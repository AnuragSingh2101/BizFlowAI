import uuid
from datetime import datetime, timezone
from typing import Any, Dict

from app.core.config import WORKFLOW_MAX_REVISIONS
from app.database.db import get_connection, get_lead_by_id
from app.workflows.checkpoint import load_state_snapshot, save_state_snapshot
from app.workflows.graph import run_post_approval, run_until_approval
from app.workflows.nodes import _run_node, generate_response_draft_node, request_human_approval_node
from app.workflows.state import WorkflowState


class WorkflowError(Exception):
    """Base error for workflow execution issues."""


class WorkflowNotFoundError(WorkflowError):
    """Raised when a workflow ID does not exist."""


class WorkflowConflictError(WorkflowError):
    """Raised when an invalid transition or duplicate active run occurs."""


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def start_workflow(lead_id: int, trigger_type: str = "manual") -> Dict[str, Any]:
    """Create a workflow run record and execute up to human approval pause."""
    if not get_lead_by_id(lead_id):
        raise ValueError(f"Lead {lead_id} not found.")

    thread_id = f"lead-{lead_id}-{uuid.uuid4().hex[:12]}"
    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO workflow_runs (lead_id, thread_id, status, trigger_type, current_step, started_at)
            VALUES (?, ?, 'Running', ?, 'validate_lead', ?)
            """,
            (lead_id, thread_id, trigger_type, _now()),
        )
        wf_id = cursor.lastrowid
        conn.commit()

    initial_state: WorkflowState = {
        "workflow_id": wf_id,
        "thread_id": thread_id,
        "lead_id": lead_id,
        "draft_version": 1,
        "created_task_ids": [],
        "retry_count": 0,
        "revision_count": 0,
        "errors": [],
        "execution_status": "Running",
        "current_step": "start",
    }

    try:
        final_state = run_until_approval(initial_state)
        save_state_snapshot(wf_id, final_state)
        with get_connection() as conn:
            conn.execute(
                "UPDATE workflow_runs SET status = ?, current_step = ? WHERE id = ?",
                (final_state.get("execution_status", "Awaiting Approval"), final_state.get("current_step", "request_human_approval"), wf_id),
            )
            conn.commit()
    except Exception as exc:
        with get_connection() as conn:
            conn.execute(
                "UPDATE workflow_runs SET status = 'Failed', error_message = ?, completed_at = ? WHERE id = ?",
                (str(exc)[:500], _now(), wf_id),
            )
            conn.commit()
        raise WorkflowError(f"Workflow #{wf_id} failed: {exc}") from exc

    return get_workflow_run(wf_id)


def resume_after_decision(workflow_id: int, decision: str, feedback: str | None = None) -> Dict[str, Any]:
    """Resume a paused workflow after Approved, Rejected, or Revision Requested."""
    state = load_state_snapshot(workflow_id)
    if state is None:
        raise WorkflowNotFoundError(f"State snapshot for workflow {workflow_id} not found.")

    state["approval_status"] = decision
    if feedback is not None:
        state["approval_feedback"] = feedback

    if decision == "Revision Requested":
        rev_count = int(state.get("revision_count") or 0) + 1
        if rev_count > WORKFLOW_MAX_REVISIONS:
            raise WorkflowConflictError(
                f"Maximum revision limit ({WORKFLOW_MAX_REVISIONS}) reached for workflow #{workflow_id}."
            )
        state["revision_count"] = rev_count
        state["draft_version"] = int(state.get("draft_version") or 1) + 1
        state = _run_node("generate_response_draft", generate_response_draft_node, state)
        state = _run_node("request_human_approval", request_human_approval_node, state)
        save_state_snapshot(workflow_id, state)
        with get_connection() as conn:
            conn.execute(
                "UPDATE workflow_runs SET status = 'Awaiting Approval', current_step = 'request_human_approval' WHERE id = ?",
                (workflow_id,),
            )
            conn.commit()
        return get_workflow_run(workflow_id)

    approved = decision == "Approved"
    final_state = run_post_approval(state, approved=approved)
    save_state_snapshot(workflow_id, final_state)
    return get_workflow_run(workflow_id)


def get_workflow_run(workflow_id: int) -> Dict[str, Any]:
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM workflow_runs WHERE id = ?", (workflow_id,)).fetchone()
    if row is None:
        raise WorkflowNotFoundError(f"Workflow {workflow_id} not found.")
    return dict(row)

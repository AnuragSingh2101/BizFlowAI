import json
import logging
import time
from datetime import datetime, timezone
from typing import Any, Callable, Dict, List

from app.agents.classification_agent import get_classification_agent
from app.agents.lead_agent import get_lead_extraction_agent
from app.database.db import get_connection, get_lead_by_id
from app.rag.retriever import Retriever
from app.services.activity_service import log_activity
from app.services.scoring_service import calculate_score, score_lead
from app.services.task_service import create_task, get_task, get_tasks_by_lead, get_all_tasks, update_task, complete_task, delete_task
from app.workflows.routing import determine_route
from app.workflows.state import WorkflowState

logger = logging.getLogger(__name__)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _record_step(
    workflow_id: int,
    node_name: str,
    status: str,
    started_at: str,
    duration_ms: int,
    metadata: Dict[str, Any],
    error_type: str | None = None,
) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO workflow_steps
            (workflow_id, node_name, status, started_at, completed_at, duration_ms, safe_output_metadata, error_type)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                workflow_id,
                node_name,
                status,
                started_at,
                _now(),
                duration_ms,
                json.dumps(metadata, default=str),
                error_type,
            ),
        )
        conn.commit()


def _run_node(name: str, fn: Callable[[WorkflowState], WorkflowState], state: WorkflowState) -> WorkflowState:
    wf_id = state["workflow_id"]
    started = _now()
    t0 = time.perf_counter()
    try:
        updated = fn(state)
        ms = int((time.perf_counter() - t0) * 1000)
        _record_step(
            wf_id,
            name,
            "Completed",
            started,
            ms,
            {"current_step": updated.get("current_step", name)},
        )
        return updated
    except Exception as exc:
        ms = int((time.perf_counter() - t0) * 1000)
        _record_step(wf_id, name, "Failed", started, ms, {}, error_type=type(exc).__name__)
        raise


def validate_lead_node(state: WorkflowState) -> WorkflowState:
    lead_id = state["lead_id"]
    lead = get_lead_by_id(lead_id)
    if not lead:
        raise ValueError(f"Lead {lead_id} not found.")
    return {
        **state,
        "lead_data": {
            "id": lead["id"],
            "name": lead["name"],
            "email": lead.get("email"),
            "company": lead.get("company"),
            "message": lead["message"],
            "source": lead.get("source", "website"),
        },
        "current_step": "validate_lead",
    }


def analyze_lead_node(state: WorkflowState) -> WorkflowState:
    lead = state["lead_data"]
    inquiry = lead.get("message", "")
    extracted = get_lead_extraction_agent().extract(inquiry)
    classified = get_classification_agent().classify(inquiry)

    analysis = {
        "customer_name": extracted.get("name") or lead.get("name"),
        "email": extracted.get("email") or lead.get("email"),
        "company": extracted.get("company") or lead.get("company"),
        "requirement": extracted.get("requirement") or inquiry,
        "budget": extracted.get("budget"),
        "currency": extracted.get("currency"),
        "timeline": extracted.get("timeline"),
        "missing_information": extracted.get("missing_info", []),
        "category": classified.get("category", "General"),
        "priority": classified.get("priority", "Medium"),
        "intent": classified.get("intent", "Low"),
        "recommended_next_action": classified.get("recommended_next_action"),
    }

    return {
        **state,
        "lead_analysis": analysis,
        "lead_category": analysis["category"],
        "priority": analysis["priority"],
        "current_step": "analyze_lead",
    }


def calculate_score_node(state: WorkflowState) -> WorkflowState:
    """Deterministic Python scoring — never uses Gemini for numeric scores."""
    lead_id = state["lead_id"]
    analysis = state.get("lead_analysis", {})
    
    # Use calculate_score from app.services.scoring_service with fields from lead analysis
    budget = analysis.get("budget")
    currency = analysis.get("currency")
    requirement = analysis.get("requirement")
    intent = analysis.get("intent", "Low")
    timeline = analysis.get("timeline")
    
    # Call calculate_score - deterministic Python function
    score_result = calculate_score(
        budget=budget,
        currency=currency,
        category=analysis.get("category", "General"),
        requirement=requirement,
        intent_signals={"intent": intent},
        urgency_signals={"timeline": timeline},
    )
    
    # Ensure lead_id is set in result
    if not score_result.get("lead_id"):
        score_result["lead_id"] = lead_id
    
    return {
        **state,
        "lead_score": score_result,
        "priority": score_result.get("priority", state.get("priority", "Medium")),
        "current_step": "calculate_score",
    }


def conditional_routing_node(state: WorkflowState) -> WorkflowState:
    route = determine_route(
        category=state.get("lead_category", "General"),
        priority=state.get("priority", "Medium"),
    )
    return {
        **state,
        "route_key": route["route_key"],
        "proposed_action": route["proposed_action"],
        "current_step": "conditional_routing",
    }


def retrieve_business_knowledge_node(state: WorkflowState) -> WorkflowState:
    """Retrieve relevant knowledge base chunks if available; degrade cleanly if empty."""
    inquiry = state.get("lead_data", {}).get("message", "")
    hits: List[Dict[str, Any]] = []
    sources: List[Dict[str, Any]] = []
    try:
        hits = Retriever().retrieve(question=inquiry, top_k=4)
        for h in hits:
            sources.append(
                {
                    "document_id": h.get("document_id"),
                    "filename": h.get("filename"),
                    "page_number": h.get("page_number"),
                    "chunk_id": h.get("chunk_id"),
                }
            )
    except Exception as exc:
        logger.info("RAG retrieval skipped/unavailable during workflow: %s", exc)
    return {
        **state,
        "retrieved_context": hits,
        "source_references": sources,
        "current_step": "retrieve_business_knowledge",
    }


def generate_recommendations_node(state: WorkflowState) -> WorkflowState:
    category = state.get("lead_category", "General")
    priority = state.get("priority", "Medium")
    action = state.get("proposed_action", "Review lead manually.")
    recs = [
        action,
        f"Classify as {category} ({priority} priority) in CRM pipeline.",
    ]
    if state.get("lead_analysis", {}).get("missing_information"):
        recs.append("Ask customer to confirm missing project details before quoting.")
    if state.get("source_references"):
        recs.append("Verify pricing and policy details against cited knowledge base documents.")
    return {
        **state,
        "recommendations": recs,
        "current_step": "generate_recommendations",
    }


def generate_response_draft_node(state: WorkflowState) -> WorkflowState:
    lead = state.get("lead_data", {})
    name = lead.get("name", "there")
    action = state.get("proposed_action", "review your inquiry")
    feedback = state.get("approval_feedback")
    version = int(state.get("draft_version") or 1)

    lines = [
        f"Hi {name},",
        "",
        "Thank you for reaching out to us. We have received your inquiry and our team is reviewing the details.",
        f"Recommended next step: {action}",
    ]
    if feedback:
        lines.append(f"(Revision note incorporated: {feedback})")
    lines.extend([
        "",
        "We will follow up shortly with tailored options and next steps. Please let us know if you have any additional details to share.",
        "",
        "Best regards,",
        "BizFlow AI Team",
    ])
    return {
        **state,
        "response_draft": "\n".join(lines),
        "draft_version": version,
        "current_step": "generate_response_draft",
    }


def request_human_approval_node(state: WorkflowState) -> WorkflowState:
    wf_id = state["workflow_id"]
    lead_id = state["lead_id"]
    draft_version = int(state.get("draft_version") or 1)

    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO workflow_approvals
            (workflow_id, lead_id, proposed_action, response_draft, draft_version, status, created_at)
            VALUES (?, ?, ?, ?, ?, 'Pending', ?)
            """,
            (
                wf_id,
                lead_id,
                state.get("proposed_action", "Review and approve follow-up action"),
                state.get("response_draft", ""),
                draft_version,
                _now(),
            ),
        )
        approval_id = cursor.lastrowid
        conn.commit()

    return {
        **state,
        "approval_id": approval_id,
        "approval_status": "Pending",
        "execution_status": "Awaiting Approval",
        "current_step": "request_human_approval",
    }


def create_follow_up_task_node(state: WorkflowState) -> WorkflowState:
    """Create at most one follow-up task per workflow run (idempotent)."""
    existing_ids = state.get("created_task_ids") or []
    if existing_ids:
        return {**state, "current_step": "create_follow_up_task"}

    lead_id = state["lead_id"]
    wf_id = state["workflow_id"]
    action = state.get("proposed_action", "Follow up with lead")
    priority = state.get("priority", "Medium")
    if priority not in ("Low", "Medium", "High"):
        priority = "Medium"

    task = create_task(
        lead_id=lead_id,
        title=f"[Workflow #{wf_id}] {action}"[:120],
        description=state.get("response_draft", "")[:500],
        priority=priority,
    )
    task_id = task["id"] if isinstance(task, dict) and "id" in task else None
    new_ids = [task_id] if task_id is not None else []
    return {
        **state,
        "created_task_ids": new_ids,
        "current_step": "create_follow_up_task",
    }


def finalize_workflow_node(state: WorkflowState) -> WorkflowState:
    wf_id = state["workflow_id"]
    lead_id = state["lead_id"]
    final_status = "Rejected" if state.get("approval_status") == "Rejected" else "Completed"

    with get_connection() as conn:
        conn.execute(
            """
            UPDATE workflow_runs
            SET status = ?, current_step = 'finalize_workflow', completed_at = ?
            WHERE id = ?
            """,
            (final_status, _now(), wf_id),
        )
        conn.commit()

    try:
        log_activity(
            lead_id=lead_id,
            event_type="workflow_completed" if final_status == "Completed" else "workflow_rejected",
            description=f"Workflow #{wf_id} finished with status: {final_status}",
            metadata={"workflow_id": wf_id, "route_key": state.get("route_key")},
        )
    except Exception:
        pass

    return {
        **state,
        "execution_status": final_status,
        "current_step": "finalize_workflow",
    }
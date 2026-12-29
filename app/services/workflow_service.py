import json
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.database.db import get_connection
from app.workflows.runner import (
    WorkflowConflictError,
    WorkflowNotFoundError,
    get_workflow_run,
    start_workflow,
)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


class WorkflowService:
    """Service layer for managing LangGraph workflow runs."""

    def run_for_lead(self, lead_id: int, trigger_type: str = "manual") -> Dict[str, Any]:
        return start_workflow(lead_id=lead_id, trigger_type=trigger_type)

    def list_workflows(
        self,
        status: Optional[str] = None,
        lead_id: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        query = "SELECT id, lead_id, thread_id, status, trigger_type, current_step, started_at, completed_at, error_message FROM workflow_runs WHERE 1=1"
        params: List[Any] = []
        if status:
            query += " AND status = ?"
            params.append(status)
        if lead_id is not None:
            query += " AND lead_id = ?"
            params.append(lead_id)
        query += " ORDER BY id DESC"

        with get_connection() as conn:
            rows = conn.execute(query, params).fetchall()
            return [dict(r) for r in rows]

    def get_workflow(self, workflow_id: int) -> Dict[str, Any]:
        row = get_workflow_run(workflow_id)
        row.pop("state_snapshot", None)
        return row

    def get_steps(self, workflow_id: int) -> List[Dict[str, Any]]:
        get_workflow_run(workflow_id)  # Ensure exists
        with get_connection() as conn:
            rows = conn.execute(
                "SELECT * FROM workflow_steps WHERE workflow_id = ? ORDER BY id ASC",
                (workflow_id,),
            ).fetchall()
        results: List[Dict[str, Any]] = []
        for r in rows:
            item = dict(r)
            meta = item.get("safe_output_metadata")
            if isinstance(meta, str):
                try:
                    item["safe_output_metadata"] = json.loads(meta)
                except Exception:
                    item["safe_output_metadata"] = {}
            results.append(item)
        return results

    def cancel_workflow(self, workflow_id: int) -> Dict[str, Any]:
        wf = get_workflow_run(workflow_id)
        if wf["status"] in ("Completed", "Cancelled", "Rejected"):
            raise WorkflowConflictError(f"Cannot cancel workflow in status '{wf['status']}'.")
        with get_connection() as conn:
            conn.execute(
                "UPDATE workflow_runs SET status = 'Cancelled', completed_at = ? WHERE id = ?",
                (_now(), workflow_id),
            )
            conn.commit()
        return self.get_workflow(workflow_id)

    def retry_workflow(self, workflow_id: int) -> Dict[str, Any]:
        wf = get_workflow_run(workflow_id)
        if wf["status"] not in ("Failed", "Cancelled"):
            raise WorkflowConflictError(f"Only Failed or Cancelled workflows can be retried (current: '{wf['status']}').")
        return start_workflow(lead_id=wf["lead_id"], trigger_type="retry")

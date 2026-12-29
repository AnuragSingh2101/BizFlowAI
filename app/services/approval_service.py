from typing import Any, Dict, List, Optional

from app.database.db import get_connection
from app.workflows.approval import (
    InvalidApprovalTransitionError,
    utc_now,
    validate_transition,
)
from app.workflows.runner import resume_after_decision


class ApprovalNotFoundError(Exception):
    """Raised when an approval ID does not exist."""


class ApprovalService:
    """Service layer for human-in-the-loop workflow approvals."""

    def list_approvals(self, status: Optional[str] = None) -> List[Dict[str, Any]]:
        query = "SELECT * FROM workflow_approvals WHERE 1=1"
        params: List[Any] = []
        if status:
            query += " AND status = ?"
            params.append(status)
        query += " ORDER BY id DESC"

        with get_connection() as conn:
            rows = conn.execute(query, params).fetchall()
            return [dict(r) for r in rows]

    def get_approval(self, approval_id: int) -> Dict[str, Any]:
        with get_connection() as conn:
            row = conn.execute(
                "SELECT * FROM workflow_approvals WHERE id = ?",
                (approval_id,),
            ).fetchone()
        if row is None:
            raise ApprovalNotFoundError(f"Approval {approval_id} not found.")
        return dict(row)

    def decide(
        self,
        approval_id: int,
        target_status: str,
        feedback: Optional[str] = None,
    ) -> Dict[str, Any]:
        approval = self.get_approval(approval_id)
        validate_transition(approval["status"], target_status)

        with get_connection() as conn:
            conn.execute(
                """
                UPDATE workflow_approvals
                SET status = ?, feedback = ?, decided_at = ?
                WHERE id = ?
                """,
                (target_status, feedback, utc_now(), approval_id),
            )
            conn.commit()

        resume_after_decision(
            workflow_id=approval["workflow_id"],
            decision=target_status,
            feedback=feedback,
        )
        return self.get_approval(approval_id)

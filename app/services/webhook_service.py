import hashlib
import hmac
import time
from typing import Any, Dict, Optional

from app.core.config import WEBHOOK_SECRET, WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS
from app.database.db import create_lead, get_connection
from app.workflows.runner import start_workflow


class WebhookAuthError(Exception):
    """Raised when webhook HMAC signature or timestamp validation fails."""


class DuplicateWebhookError(Exception):
    """Raised when an event_id has already been processed."""


def verify_webhook_signature(
    raw_body: bytes,
    signature_header: Optional[str],
    timestamp_header: Optional[str],
    secret: str = WEBHOOK_SECRET,
    tolerance_seconds: int = WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS,
) -> None:
    """Validate HMAC-SHA256 webhook signature and timestamp window."""
    if not secret:
        raise WebhookAuthError("WEBHOOK_SECRET is not configured on the server.")
    if not signature_header:
        raise WebhookAuthError("Missing X-BizFlow-Signature header.")
    if not timestamp_header:
        raise WebhookAuthError("Missing X-BizFlow-Timestamp header.")

    try:
        ts = int(timestamp_header)
    except ValueError as exc:
        raise WebhookAuthError("Invalid X-BizFlow-Timestamp header.") from exc

    if abs(int(time.time()) - ts) > tolerance_seconds:
        raise WebhookAuthError("Webhook timestamp is outside the allowed tolerance window.")

    signed_payload = f"{timestamp_header}.".encode("utf-8") + raw_body
    expected = hmac.new(secret.encode("utf-8"), signed_payload, hashlib.sha256).hexdigest()

    provided = signature_header.replace("sha256=", "").strip()
    if not hmac.compare_digest(expected, provided):
        raise WebhookAuthError("Invalid webhook signature.")


def process_lead_webhook(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Idempotently process an authenticated lead webhook and trigger its workflow."""
    event_id = payload["event_id"]

    with get_connection() as conn:
        existing = conn.execute(
            "SELECT * FROM webhook_events WHERE event_id = ?",
            (event_id,),
        ).fetchone()
    if existing:
        existing_dict = dict(existing)
        return {
            "event_id": event_id,
            "lead_id": existing_dict.get("lead_id") or 0,
            "workflow_id": existing_dict.get("workflow_id") or 0,
            "status": existing_dict.get("processing_status", "Duplicate"),
            "duplicate": True,
        }

    lead = create_lead(
        {
            "name": payload["name"],
            "email": payload.get("email"),
            "company": payload.get("company"),
            "message": payload["message"],
            "source": payload.get("source", "webhook"),
        }
    )
    wf = start_workflow(lead_id=lead["id"], trigger_type="webhook")

    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO webhook_events
            (event_id, event_type, lead_id, workflow_id, processing_status)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                event_id,
                payload.get("event_type", "lead.created"),
                lead["id"],
                wf["id"],
                wf["status"],
            ),
        )
        conn.commit()

    return {
        "event_id": event_id,
        "lead_id": lead["id"],
        "workflow_id": wf["id"],
        "status": wf["status"],
        "duplicate": False,
    }

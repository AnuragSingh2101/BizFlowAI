import json

from fastapi import APIRouter, Header, HTTPException, Request, status

from app.core.config import WEBHOOK_MAX_PAYLOAD_BYTES
from app.schemas.webhook import WebhookLeadPayload, WebhookLeadResponse
from app.services.webhook_service import (
    WebhookAuthError,
    process_lead_webhook,
    verify_webhook_signature,
)

router = APIRouter(tags=["Webhooks"])


@router.post("/leads", response_model=WebhookLeadResponse)
async def receive_lead_webhook(
    request: Request,
    x_bizflow_signature: str | None = Header(default=None),
    x_bizflow_timestamp: str | None = Header(default=None),
):
    """Receive an HMAC-SHA256 authenticated lead inquiry webhook and trigger a workflow."""
    raw_body = await request.body()
    if len(raw_body) > WEBHOOK_MAX_PAYLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Webhook payload exceeds maximum allowed size.",
        )

    try:
        verify_webhook_signature(
            raw_body=raw_body,
            signature_header=x_bizflow_signature,
            timestamp_header=x_bizflow_timestamp,
        )
    except WebhookAuthError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc))

    try:
        data = json.loads(raw_body.decode("utf-8"))
        payload = WebhookLeadPayload.model_validate(data)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=f"Invalid payload: {exc}")

    return process_lead_webhook(payload.model_dump())

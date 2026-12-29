import hashlib
import hmac
import json
import time

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services import llm_client, webhook_service
from app.workflows.approval import InvalidApprovalTransitionError, validate_transition
from app.workflows.routing import determine_route

client = TestClient(app)


# --- Deterministic routing tests ---

def test_conditional_routing_sales_high():
    route = determine_route("Sales", "High")
    assert route["route_key"] == "sales_high"


def test_conditional_routing_sales_medium():
    route = determine_route("Sales", "Medium")
    assert route["route_key"] == "sales_medium"


def test_conditional_routing_support():
    route = determine_route("Technical Support", "High")
    assert route["route_key"] == "technical_support"


def test_conditional_routing_unknown_defaults_to_general():
    route = determine_route("UnknownCategory", "Low")
    assert route["route_key"] == "general"


# --- Approval transition validation tests ---

def test_approval_transitions():
    validate_transition("Pending", "Approved")
    validate_transition("Pending", "Rejected")
    validate_transition("Pending", "Revision Requested")
    with pytest.raises(InvalidApprovalTransitionError):
        validate_transition("Approved", "Rejected")
    with pytest.raises(InvalidApprovalTransitionError):
        validate_transition("Rejected", "Approved")


# --- End-to-end workflow + approval lifecycle tests (mocked LLM) ---

def _mock_gemini_response(system_prompt, user_prompt, schema):
    return {
        "lead_id": 1,
        "customer_name": "Rahul Sharma",
        "email": "rahul@example.com",
        "company": "UrbanStyle Clothing",
        "requirement": "E-commerce website with payments and inventory management",
        "budget": 60000.0,
        "currency": "INR",
        "timeline": "Within six weeks",
        "category": "Sales",
        "priority": "High",
        "intent": "High",
        "missing_information": [],
        "recommended_next_action": "Schedule consultation",
        "confidence": 0.9,
        "provider": "gemini",
        "model": "gemini-3.5-flash-lite",
        "created_at": "2026-01-01T00:00:00",
    }


def _create_sample_lead():
    resp = client.post(
        "/api/leads/",
        json={
            "name": "Rahul Sharma",
            "email": "rahul@example.com",
            "company": "UrbanStyle Clothing",
            "message": "We need an e-commerce website with payments, inventory management and order tracking. Budget INR 60,000, six weeks.",
            "source": "website",
        },
    )
    assert resp.status_code == 201
    return resp.json()["id"]


def test_workflow_pauses_then_approves_and_prevents_duplicate_approval(monkeypatch):
    monkeypatch.setattr(llm_client, "generate_llm_response", _mock_gemini_response)
    lead_id = _create_sample_lead()

    # Start workflow -> should pause at Awaiting Approval
    run_resp = client.post("/api/workflows/run", json={"lead_id": lead_id})
    assert run_resp.status_code == 201
    wf = run_resp.json()
    assert wf["status"] == "Awaiting Approval"
    wf_id = wf["id"]

    # Step history should be recorded
    steps_resp = client.get(f"/api/workflows/{wf_id}/steps")
    assert steps_resp.status_code == 200
    step_names = [s["node_name"] for s in steps_resp.json()]
    assert "validate_lead" in step_names
    assert "request_human_approval" in step_names

    # Find pending approval
    approvals_resp = client.get("/api/approvals/?status=Pending")
    assert approvals_resp.status_code == 200
    matching = [a for a in approvals_resp.json()["approvals"] if a["workflow_id"] == wf_id]
    assert len(matching) == 1
    approval_id = matching[0]["id"]

    # Approve -> resumes workflow to Completed
    approve_resp = client.post(f"/api/approvals/{approval_id}/approve", json={"feedback": "Looks good"})
    assert approve_resp.status_code == 200
    assert approve_resp.json()["status"] == "Approved"

    final_wf = client.get(f"/api/workflows/{wf_id}").json()
    assert final_wf["status"] == "Completed"

    # Duplicate approval must fail with 409
    dup_resp = client.post(f"/api/approvals/{approval_id}/approve", json={})
    assert dup_resp.status_code == 409


def test_workflow_rejection_terminates_safely(monkeypatch):
    monkeypatch.setattr(llm_client, "generate_llm_response", _mock_gemini_response)
    lead_id = _create_sample_lead()

    wf_id = client.post("/api/workflows/run", json={"lead_id": lead_id}).json()["id"]
    matching = [a for a in client.get("/api/approvals/?status=Pending").json()["approvals"] if a["workflow_id"] == wf_id]
    approval_id = matching[0]["id"]

    rej_resp = client.post(f"/api/approvals/{approval_id}/reject", json={"feedback": "Not a fit"})
    assert rej_resp.status_code == 200
    assert rej_resp.json()["status"] == "Rejected"

    assert client.get(f"/api/workflows/{wf_id}").json()["status"] == "Rejected"


def test_workflow_invalid_lead_returns_404():
    resp = client.post("/api/workflows/run", json={"lead_id": 999999})
    assert resp.status_code == 404


# --- Webhook security & idempotency tests ---

def test_webhook_rejects_missing_signature(monkeypatch):
    monkeypatch.setattr(webhook_service, "WEBHOOK_SECRET", "test-secret")
    resp = client.post(
        "/api/webhooks/leads",
        json={"event_id": "evt-no-sig", "name": "Test", "message": "Hi"},
    )
    assert resp.status_code == 401


def test_webhook_valid_signature_and_idempotency(monkeypatch):
    secret = "test-secret-key"
    monkeypatch.setattr(webhook_service, "WEBHOOK_SECRET", secret)
    monkeypatch.setattr(llm_client, "generate_llm_response", _mock_gemini_response)

    # Ensure route picks up monkeypatched secret
    from app.api.routes import webhooks as webhooks_route
    monkeypatch.setattr(
        webhooks_route,
        "verify_webhook_signature",
        lambda raw_body, signature_header, timestamp_header: webhook_service.verify_webhook_signature(
            raw_body, signature_header, timestamp_header, secret=secret
        ),
    )

    event_id = f"evt-idem-{int(time.time() * 1000)}"
    payload = {
        "event_id": event_id,
        "event_type": "lead.created",
        "name": "Rahul Sharma",
        "email": "rahul@example.com",
        "company": "UrbanStyle Clothing",
        "message": "Need an e-commerce store.",
    }
    raw = json.dumps(payload).encode("utf-8")
    ts = str(int(time.time()))
    sig = hmac.new(secret.encode("utf-8"), f"{ts}.".encode("utf-8") + raw, hashlib.sha256).hexdigest()

    headers = {
        "Content-Type": "application/json",
        "X-BizFlow-Timestamp": ts,
        "X-BizFlow-Signature": f"sha256={sig}",
    }

    r1 = client.post("/api/webhooks/leads", content=raw, headers=headers)
    assert r1.status_code == 200
    assert r1.json()["duplicate"] is False

    r2 = client.post("/api/webhooks/leads", content=raw, headers=headers)
    assert r2.status_code == 200
    assert r2.json()["duplicate"] is True
    assert r2.json()["lead_id"] == r1.json()["lead_id"]
    assert r2.json()["workflow_id"] == r1.json()["workflow_id"]

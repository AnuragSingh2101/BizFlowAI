"""Local HMAC-SHA256 webhook simulator for testing POST /api/webhooks/leads.

Usage:
    set WEBHOOK_SECRET=your-local-secret
    python scripts/simulate_webhook.py
"""
import hashlib
import hmac
import json
import os
import time
import urllib.request
import uuid

WEBHOOK_URL = os.getenv("WEBHOOK_URL", "http://127.0.0.1:8001/api/webhooks/leads")
WEBHOOK_SECRET = os.getenv("WEBHOOK_SECRET", "dev-webhook-secret")


def send_sample_webhook() -> None:
    payload = {
        "event_id": f"evt-{uuid.uuid4().hex[:12]}",
        "event_type": "lead.created",
        "name": "Rahul Sharma",
        "email": "rahul@example.com",
        "company": "UrbanStyle Clothing",
        "message": (
            "We need an e-commerce website with payments, inventory management "
            "and order tracking. Our budget is INR 60,000, and we want to launch within six weeks."
        ),
        "source": "webhook_simulator",
    }

    raw_body = json.dumps(payload).encode("utf-8")
    timestamp = str(int(time.time()))
    signed = f"{timestamp}.".encode("utf-8") + raw_body
    signature = hmac.new(WEBHOOK_SECRET.encode("utf-8"), signed, hashlib.sha256).hexdigest()

    req = urllib.request.Request(
        WEBHOOK_URL,
        data=raw_body,
        headers={
            "Content-Type": "application/json",
            "X-BizFlow-Timestamp": timestamp,
            "X-BizFlow-Signature": f"sha256={signature}",
        },
        method="POST",
    )

    with urllib.request.urlopen(req, timeout=30) as resp:
        print(f"Status: {resp.status}")
        print(resp.read().decode("utf-8"))


if __name__ == "__main__":
    send_sample_webhook()

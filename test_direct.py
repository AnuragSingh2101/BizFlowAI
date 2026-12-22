from fastapi.testclient import TestClient
from app.main import app
import traceback

client = TestClient(app)

# First create a lead
payload = {
    "name": "Test Customer",
    "email": "test@example.com",
    "company": "Test Company",
    "message": "I need help automating my business workflow.",
    "source": "website"
}

try:
    response = client.post("/api/leads/", json=payload)
    print("Status:", response.status_code)
    print("Response:", response.json())
    print("Lead ID:", response.json().get("id") if response.status_code == 201 else "N/A")
except Exception as e:
    print("Error:", e)
    traceback.print_exc()
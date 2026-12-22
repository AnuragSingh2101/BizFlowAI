from fastapi.testclient import TestClient
from app.main import app
import traceback

client = TestClient(app)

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
except Exception as e:
    print("Error:", e)
    traceback.print_exc()
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

# Test GET /api/leads/
print("Testing GET /api/leads/")
response = client.get('/api/leads/')
print(f"Status: {response.status_code}")
print(f"Response: {response.json() if response.status_code != 500 else '500 error'}")

# Test POST /api/leads/ with valid data
print("\nTesting POST /api/leads/ with valid data")
payload = {
    "name": "Test Customer",
    "email": "test@example.com",
    "company": "Test Company",
    "message": "I need help automating my business workflow.",
    "source": "website"
}
response = client.post('/api/leads/', json=payload)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")

# Test GET /api/leads/ after creating a lead
print("\nTesting GET /api/leads/ after creating a lead")
response = client.get('/api/leads/')
print(f"Status: {response.status_code}")
print(f"Response: {response.json() if response.status_code != 500 else '500 error'}")
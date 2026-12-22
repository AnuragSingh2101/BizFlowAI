from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.main import app

# Check if the leads router is included
print('API routes:')
for route in app.routes:
    path = getattr(route, 'path', None)
    if path and '/api/' in path:
        methods = getattr(route, 'methods', '?')
        print(f'  {path}: {methods}')

# Try hitting the API directly
print('\nTrying /api/leads/...')
client = TestClient(app)
response = client.get('/api/leads/')
print('GET /api/leads/ status:', response.status_code)
if response.status_code == 200:
    print('GET /api/leads/ response:', response.json())
else:
    print('GET /api/leads/ response (not 200)')

response = client.post('/api/leads/', json={'name': 'Test', 'message': 'Hi'})
print('POST /api/leads/ status:', response.status_code)
if response.status_code in (200, 201):
    print('POST /api/leads/ response:', response.json())
else:
    print('POST /api/leads/ response:', response.json())
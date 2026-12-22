from fastapi import FastAPI, APIRouter

# Create a router like in the code
router = APIRouter(tags=['Leads'])

@router.post('/')
def submit_lead():
    return {'status': 'ok'}

@router.get('/')
def list_leads():
    return []

# Create app
app = FastAPI()

# Include router with prefix
app.include_router(router, prefix='/api/leads')

# Check app router collection
print('App router collection:')
if hasattr(app, 'router'):
    print(f'  Has router: True')
    r = app.router
    print(f'  Router type: {type(r)}')
    if hasattr(r, 'routes'):
        print(f'  Router routes count: {len(r.routes)}')
        for i, Route in enumerate(r.routes):
            print(f'    {i}: path={getattr(Route, "path", "?")}, name={getattr(Route, "name", "?")}')
else:
    print('  Has router: False')
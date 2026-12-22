from app.main import app

# Print all routes
print('Registered routes:')
for route in app.routes:
    if hasattr(route, 'methods') or hasattr(route, 'path'):
        path = getattr(route, "path", "?")
        methods = getattr(route, "methods", "?")
        print(f'  {path}: {methods}')

# Also print the router
print('\nRouter check:')
leads_router = None
try:
    from app.api.routes.leads import router as leads_router
    print(f'Leads router imported: {leads_router}')
    print(f'Leads router routes:')
    for route in leads_router.routes:
        if hasattr(route, 'methods') or hasattr(route, 'path'):
            path = getattr(route, "path", "?")
            methods = getattr(route, "methods", "?")
            print(f'    {path}: {methods}')
except Exception as e:
    print(f'Error importing leads router: {e}')
from app.api.routes.leads import router as leads_router

# Check the router's routes directly  
print('Router routes (direct):')
for route in leads_router.routes:
    path = getattr(route, 'path', '?')
    methods = getattr(route, 'methods', '?')
    print(f'  {path}: {methods}')

# Check if the router has a prefix
print()
print('Router prefix:', getattr(leads_router, 'prefix', 'N/A'))
print('Router routes:', leads_router.routes)
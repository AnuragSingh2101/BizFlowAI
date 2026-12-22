from app.main import app

# Check if leads_router is included
print('Number of routes:', len(app.routes))

# Print route paths
print('\nRoute paths:')
for route in app.routes:
    path = getattr(route, 'path', None)
    if path:
        print('  ', path)
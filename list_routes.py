from app.main import app

# Print all routes
print('Registered routes:')
for route in app.routes:
    if hasattr(route, 'methods') or hasattr(route, 'path'):
        path = getattr(route, "path", "?")
        methods = getattr(route, "methods", "?")
        print(f'  {path}: {methods}')
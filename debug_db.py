import sqlite3
from pathlib import Path

db_path = Path('data/bizflow.db')
print('DB path:', db_path)
print('Exists:', db_path.exists())

conn = sqlite3.connect(db_path)
tables = conn.execute('SELECT name FROM sqlite_master WHERE type="table"').fetchall()
print('Tables:', tables)

# Check leads table schema
schema = conn.execute('PRAGMA table_info(leads)').fetchall()
print('Leads schema:', schema)

# Check if there's data
leads = conn.execute('SELECT * FROM leads').fetchall()
print('Leads count:', len(leads))
for lead in leads:
    print('Lead:', lead)

conn.close()
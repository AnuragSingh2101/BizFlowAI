
import sqlite3
from pathlib import Path

from app.core.config import DATABASE_PATH


def get_connection():
    """Create a SQLite database connection."""
    db_path = Path(DATABASE_PATH)
    db_path.parent.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(db_path)
    connection.row_factory = sqlite3.Row

    return connection


def init_db():
    """Initialize the database and create required tables."""

    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS leads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT,
                company TEXT,
                message TEXT NOT NULL,
                source TEXT DEFAULT 'website',
                status TEXT DEFAULT 'new',
                priority TEXT DEFAULT 'pending',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS lead_analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lead_id INTEGER NOT NULL,
                extracted_data JSON,
                classification TEXT DEFAULT 'General',
                priority TEXT DEFAULT 'Medium',
                intent TEXT DEFAULT 'Low',
                recommended_next_action TEXT,
                confidence REAL DEFAULT 0.0,
                provider TEXT DEFAULT '',
                model TEXT DEFAULT '',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
            )
            """
        )

        # Create index for faster lookups by lead_id
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_lead_analyses_lead_id ON lead_analyses(lead_id)"
        )

        connection.commit()


def create_lead(lead_data: dict):
    """Save a new lead and return its database record."""

    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO leads
            (name, email, company, message, source)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                lead_data["name"],
                lead_data.get("email"),
                lead_data.get("company"),
                lead_data["message"],
                lead_data.get("source", "website"),
            ),
        )

        lead_id = cursor.lastrowid
        connection.commit()

        result = connection.execute(
            "SELECT * FROM leads WHERE id = ?",
            (lead_id,),
        ).fetchone()

        return dict(result)


def get_all_leads():
    """Retrieve all leads, newest first."""

    with get_connection() as connection:
        rows = connection.execute(
            "SELECT * FROM leads ORDER BY id DESC"
        ).fetchall()

        return [dict(row) for row in rows]


def get_lead_by_id(lead_id: int):
    """Retrieve a lead by its ID.

    Returns the lead dictionary if found, None otherwise.
    """

    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM leads WHERE id = ?",
            (lead_id,),
        ).fetchone()

    if row is None:
        return None

    return dict(row)

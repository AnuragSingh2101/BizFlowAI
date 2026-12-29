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

        # =====================================================
        # Day 2: New tables for intelligent lead management
        # =====================================================

        # Lead scores table - a lead may have multiple historical score records
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS lead_scores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lead_id INTEGER NOT NULL,
                score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
                priority TEXT NOT NULL CHECK (priority IN ('Low', 'Medium', 'High')),
                breakdown JSON NOT NULL,
                explanation TEXT,
                unknown_signals JSON DEFAULT '[]',
                analyzed_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
            )
            """
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_lead_scores_lead_id ON lead_scores(lead_id)"
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_lead_scores_score ON lead_scores(score)"
        )

        # Follow-up tasks table
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS follow_up_tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lead_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                description TEXT,
                priority TEXT DEFAULT 'Medium',
                status TEXT DEFAULT 'Pending',
                due_date TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT,
                completed_at TEXT,
                FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
            )
        """
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_tasks_lead_id ON follow_up_tasks(lead_id)"
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_tasks_status ON follow_up_tasks(status)"
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_tasks_priority ON follow_up_tasks(priority)"
        )

        # Activity log table
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS activity_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lead_id INTEGER NOT NULL,
                event_type TEXT NOT NULL,
                description TEXT NOT NULL,
                metadata JSON,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
            )
        """
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_activities_lead_id ON activity_logs(lead_id)"
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_activities_event_type ON activity_logs(event_type)"
        )

        # =====================================================
        # Phase 4: RAG Document Intelligence metadata table
        # =====================================================
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                original_filename TEXT NOT NULL,
                stored_filename TEXT NOT NULL UNIQUE,
                file_type TEXT NOT NULL,
                file_size INTEGER NOT NULL,
                content_hash TEXT NOT NULL UNIQUE,
                chunk_count INTEGER DEFAULT 0,
                status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Processing', 'Completed', 'Failed')),
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
                processing_error TEXT
            )
            """
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status)"
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_documents_content_hash ON documents(content_hash)"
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
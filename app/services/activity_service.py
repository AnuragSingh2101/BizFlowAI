import logging
from datetime import datetime
from typing import Dict, Any, List, Optional

from app.database.db import get_connection, get_lead_by_id

logger = logging.getLogger(__name__)


VALID_EVENT_TYPES = {
    "lead_created",
    "lead_analyzed",
    "lead_scored",
    "recommendation_generated",
    "task_created",
    "task_updated",
    "task_completed",
    "activity_logged",
}


def _validate_event_type(event_type: str) -> bool:
    """Validate that the event type is supported."""
    return event_type in VALID_EVENT_TYPES


def log_activity(
    lead_id: int,
    event_type: str,
    description: str,
    metadata: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Log an activity event for a lead.

    Each activity should contain:
    - id
    - lead_id
    - event_type
    - description
    - metadata (JSON)
    - created_at
    """
    if not _validate_event_type(event_type):
        raise ValueError(f"Invalid event_type: {event_type}. Must be one of {VALID_EVENT_TYPES}")

    # Verify lead exists
    lead = get_lead_by_id(lead_id)
    if lead is None:
        raise ValueError(f"Lead with id {lead_id} not found")

    now = datetime.now().isoformat()

    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO activity_logs
            (lead_id, event_type, description, metadata, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                lead_id,
                event_type,
                description,
                str(metadata) if metadata else None,
                now,
            ),
        )
        activity_id = connection.lastrowid
        connection.commit()

        # Retrieve the created activity
        activity = connection.execute(
            "SELECT * FROM activity_logs WHERE id = ?",
            (activity_id,),
        ).fetchone()

    return dict(activity)


def get_activities_by_lead(
    lead_id: int,
) -> List[Dict[str, Any]]:
    """Retrieve the activity history for a lead."""
    # Verify lead exists
    lead = get_lead_by_id(lead_id)
    if lead is None:
        raise ValueError(f"Lead with id {lead_id} not found")

    with get_connection() as connection:
        rows = connection.execute(
            "SELECT * FROM activity_logs WHERE lead_id = ? ORDER BY created_at DESC"
        ).fetchall()

    return [dict(row) for row in row]


def get_recent_activities(
    lead_id: int,
    event_type: Optional[str] = None,
    limit: int = 50,
) -> List[Dict[str, Any]]:
    """Retrieve recent activities for a lead, optionally filtered by event type."""
    # Verify lead exists
    lead = get_lead_by_id(lead_id)
    if lead is None:
        raise ValueError(f"Lead with id {lead_id} not found")

    with get_connection() as connection:
        query = "SELECT * FROM activity_logs WHERE lead_id = ?"
        params = [lead_id]

        if event_type:
            if event_type not in {
                "lead_created",
                "lead_analyzed",
                "lead_scored",
                "recommendation_generated",
                "task_created",
                "task_updated",
                "task_completed",
                "activity_logged",
            }:
                raise ValueError(f"Invalid event_type: {event_type}")
            query += " AND event_type = ?"
            params.append(event_type)

        query += " ORDER BY created_at DESC LIMIT ?"
        params.append(limit)

        rows = connection.execute(query, params).fetchall()

    return [dict(row) for row in row]


# Note: Table initialization is handled by init_db() in app.database.db,
# which is called once at app startup in app.main.
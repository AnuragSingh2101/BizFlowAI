import logging
from datetime import datetime, date
from typing import Dict, Any, List, Optional

from app.database.db import get_connection, get_lead_by_id

logger = logging.getLogger(__name__)


# Supported statuses and priorities
VALID_STATUSES = {"Pending", "In Progress", "Completed", "Cancelled"}
VALID_PRIORITIES = {"Low", "Medium", "High"}


def _validate_status(status: str) -> bool:
    """Validate that a status value is supported."""
    return status in VALID_STATUSES


def _validate_priority(priority: str) -> bool:
    """Validate that a priority value is supported."""
    return priority in VALID_PRIORITIES


def _validate_date(value: Any) -> bool:
    """Validate that a value can be parsed as a date."""
    if value is None:
        return True
    try:
        from datetime import date, datetime

        if isinstance(value, date):
            return True
        datetime.strptime(str(value), "%Y-%m-%d")
        return True
    except (ValueError, TypeError):
        return False


def create_task(
    lead_id: int,
    title: str,
    description: str,
    priority: str = "Medium",
    due_date: Optional[date] = None,
    status: str = "Pending",
) -> Dict[str, Any]:
    """
    Create a new follow-up task for a lead.

    Requirements:
    - Task must reference an existing lead.
    - Validate date and status values.
    - Return the created task record.
    """
    if not _validate_status(status):
        raise ValueError(f"Invalid status: {status}. Must be one of {VALID_STATUSES}")

    if not _validate_priority(priority):
        raise ValueError(f"Invalid priority: {priority}. Must be one of {VALID_PRIORITIES}")

    if not _validate_date(due_date):
        raise ValueError(f"Invalid due_date: {due_date}. Must be a valid date or None.")

    # Verify lead exists
    lead = get_lead_by_id(lead_id)
    if lead is None:
        raise ValueError(f"Lead with id {lead_id} not found")

    now = datetime.now().isoformat()

    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO follow_up_tasks
            (lead_id, title, description, priority, status, due_date, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                lead_id,
                title,
                description,
                priority,
                status,
                due_date.isoformat() if due_date else None,
                now,
                now,
            ),
        )
        task_id = cursor.lastrowid
        connection.commit()

        # Retrieve the created task
        task = connection.execute(
            "SELECT * FROM follow_up_tasks WHERE id = ?",
            (task_id,),
        ).fetchone()

    return dict(task)


def get_task(task_id: int) -> Optional[Dict[str, Any]]:
    """Retrieve a task by its ID."""
    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM follow_up_tasks WHERE id = ?",
            (task_id,),
        ).fetchone()

    if row is None:
        return None

    return dict(row)


def get_tasks_by_lead(
    lead_id: int,
    status: Optional[str] = None,
    priority: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """Retrieve tasks for a lead, optionally filtered by status and priority."""
    # Verify lead exists
    lead = get_lead_by_id(lead_id)
    if lead is None:
        raise ValueError(f"Lead with id {lead_id} not found")

    with get_connection() as connection:
        query = "SELECT * FROM follow_up_tasks WHERE lead_id = ?"
        params = [lead_id]

        if status:
            if status not in VALID_STATUSES:
                raise ValueError(f"Invalid status: {status}")
            query += " AND status = ?"
            params.append(status)

        if priority:
            if priority not in VALID_PRIORITIES:
                raise ValueError(f"Invalid priority: {priority}")
            query += " AND priority = ?"
            params.append(priority)

        query += " ORDER BY created_at DESC"

        rows = connection.execute(query, params).fetchall()

    return [dict(row) for row in row]


def get_all_tasks(
    status: Optional[str] = None,
    priority: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """Retrieve all tasks, optionally filtered by status and priority."""
    with get_connection() as connection:
        query = "SELECT * FROM follow_up_tasks"
        params = []

        if status:
            if status not in VALID_STATUSES:
                raise ValueError(f"Invalid status: {status}")
            query += " WHERE status = ?"
            params.append(status)

        if priority:
            if priority not in VALID_PRIORITIES:
                raise ValueError(f"Invalid priority: {priority}")
            query += (" AND priority = ?" if not status else " AND priority = ?")

        query += " ORDER BY created_at DESC"

        rows = connection.execute(query, params).fetchall()

    return [dict(row) for row in row]


def update_task(
    task_id: int,
    status: Optional[str] = None,
    due_date: Optional[date] = None,
    title: Optional[str] = None,
    description: Optional[str] = None,
) -> Optional[Dict[str, Any]]:
    """
    Update a task's fields.

    Only provided fields are updated; others remain unchanged.
    Validates status and date values.
    """
    # Build the update clause dynamically
    set_parts = []
    params = []

    if status is not None:
        if status not in VALID_STATUSES:
            raise ValueError(f"Invalid status: {status}")
        set_parts.append("status = ?")
        params.append(status)

    if due_date is not None:
        from datetime import date, datetime

        if not _validate_date(due_date):
            raise ValueError(f"Invalid due_date: {due_date}")
        set_parts.append("due_date = ?")
        params.append(due_date.isoformat() if isinstance(due_date, date) else due_date)

    if title is not None:
        set_parts.append("title = ?")
        params.append(title)

    if description is not None:
        set_parts.append("description = ?")
        params.append(description)

    if not set_parts:
        # Nothing to update
        return get_task(task_id)

    params.append(task_id)

    with get_connection() as connection:
        query = f"UPDATE follow_up_tasks SET {', '.join(set_parts)} WHERE id = ?"
        connection.execute(query, params)
        connection.commit()

        return get_task(task_id)


def complete_task(task_id: int) -> Optional[Dict[str, Any]]:
    """Mark a task as Completed and set completed_at."""
    from datetime import datetime

    now = datetime.now().isoformat()

    with get_connection() as connection:
        # Update status and set completed_at
        connection.execute(
            """
            UPDATE follow_up_tasks
            SET status = 'Completed', completed_at = ?
            WHERE id = ?
            """,
            (now, task_id),
        )
        connection.commit()

        return get_task(task_id)


def delete_task(task_id: int) -> bool:
    """Delete a task (soft delete by marking as Cancelled)."""
    with get_connection() as connection:
        connection.execute(
            "UPDATE follow_up_tasks SET status = 'Cancelled', updated_at = ? WHERE id = ?",
            (datetime.now().isoformat(), task_id),
        )
        connection.commit()
        return True
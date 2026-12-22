from fastapi import APIRouter, HTTPException, status
from typing import Dict, Any, List, Optional

from app.database.db import get_connection, get_lead_by_id
from app.services.task_service import create_task, get_tasks_by_lead, get_all_tasks, update_task, complete_task, delete_task
from app.schemas.task import Task
from datetime import date


router = APIRouter(
    prefix="/api/tasks",
    tags=["Tasks"]
)


@router.post(
    "/",
    response_model=Task,
    status_code=status.HTTP_201_CREATED
)
def create_task_endpoint(
    lead_id: int,
    title: str,
    description: str = "",
    priority: str = "Medium",
    due_date: date = None,
    status: str = "Pending",
):
    """
    Create a new follow-up task for a lead.

    Requirements:
    - Task must reference an existing lead.
    - Validate date and status values.
    """
    # Verify lead exists
    lead = get_lead_by_id(lead_id)
    if lead is None:
        raise HTTPException(
            status_code=404,
            detail=f"Lead with id {lead_id} not found"
        )

    try:
        task = create_task(
            lead_id=lead_id,
            title=title,
            description=description,
            priority=priority,
            due_date=due_date,
            status=status,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=422,
            detail=str(e)
        )

    return task


@router.get(
    "/",
    response_model=List[Task]
)
def list_tasks(
    lead_id: Optional[int] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
):
    """
    List tasks with optional filters:
    - lead_id: filter by lead
    - status: filter by status (Pending, In Progress, Completed, Cancelled)
    - priority: filter by priority (Low, Medium, High)
    """
    # Validate status if provided
    if status and status not in {"Pending", "In Progress", "Completed", "Cancelled"}:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid status: {status}. Must be one of: Pending, In Progress, Completed, Cancelled"
        )

    # Validate priority if provided
    if priority and priority not in {"Low", "Medium", "High"}:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid priority: {priority}. Must be one of: Low, Medium, High"
        )

    if lead_id:
        tasks = get_tasks_by_lead(lead_id=lead_id, status=status, priority=priority)
    else:
        tasks = get_all_tasks(status=status, priority=priority)

    return tasks


@router.get(
    "/{task_id}",
    response_model=Task
)
def get_task_endpoint(task_id: int):
    """Retrieve a task by its ID."""
    task = get_task(task_id)
    if task is None:
        raise HTTPException(
            status_code=404,
            detail=f"Task with id {task_id} not found"
        )
    return task


@router.patch(
    "/{task_id}",
    response_model=Task
)
def update_task_endpoint(
    task_id: int,
    status: Optional[str] = None,
    due_date: date = None,
    title: Optional[str] = None,
    description: Optional[str] = None,
):
    """
    Update a task's fields.

    Only provided fields are updated; others remain unchanged.
    Validates status and date values.
    """
    # Validate status if provided
    if status and status not in {"Pending", "In Progress", "Completed", "Cancelled"}:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid status: {status}"
        )

    # Validate due_date if provided
    from datetime import date as DateType
    if due_date is not None:
        # due_date is already a date object from the schema
        pass
    else:
        due_date = None

    try:
        updated = update_task(
            task_id=task_id,
            status=status,
            due_date=due_date,
            title=title,
            description=description,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=422,
            detail=str(e)
        )

    if updated is None:
        raise HTTPException(
            status_code=404,
            detail=f"Task with id {task_id} not found"
        )

    return updated


def _delete_task(task_id: int):
    """Delete a task (soft delete by marking as Cancelled)."""
    try:
        delete_task(task_id)
    except Exception:
        raise HTTPException(
            status_code=404,
            detail=f"Task with id {task_id} not found"
        )
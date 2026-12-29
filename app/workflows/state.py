from typing import Any, Dict, List, Optional, TypedDict


class WorkflowState(TypedDict, total=False):
    """Serializable state passed across LangGraph workflow nodes."""
    workflow_id: int
    thread_id: str
    lead_id: int
    lead_data: Dict[str, Any]
    lead_analysis: Dict[str, Any]
    lead_score: Dict[str, Any]
    lead_category: str
    priority: str
    route_key: str
    proposed_action: str
    retrieved_context: List[Dict[str, Any]]
    source_references: List[Dict[str, Any]]
    recommendations: List[str]
    response_draft: str
    draft_version: int
    approval_id: Optional[int]
    approval_status: str
    approval_feedback: Optional[str]
    created_task_ids: List[int]
    current_step: str
    execution_status: str
    retry_count: int
    revision_count: int
    errors: List[str]

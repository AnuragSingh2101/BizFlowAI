import logging

from app.workflows.checkpoint import get_langgraph_checkpointer
from app.workflows.nodes import (
    _run_node,
    analyze_lead_node,
    calculate_score_node,
    conditional_routing_node,
    create_follow_up_task_node,
    finalize_workflow_node,
    generate_recommendations_node,
    generate_response_draft_node,
    request_human_approval_node,
    retrieve_business_knowledge_node,
    validate_lead_node,
)
from app.workflows.state import WorkflowState

logger = logging.getLogger(__name__)


def build_langgraph_app():
    """Compile the LangGraph StateGraph if langgraph is installed, otherwise return None."""
    try:
        from langgraph.graph import END, START, StateGraph
    except ImportError:
        logger.debug("langgraph not installed; using deterministic sequential graph runner.")
        return None

    graph = StateGraph(WorkflowState)
    graph.add_node("validate_lead", lambda s: _run_node("validate_lead", validate_lead_node, s))
    graph.add_node("analyze_lead", lambda s: _run_node("analyze_lead", analyze_lead_node, s))
    graph.add_node("calculate_score", lambda s: _run_node("calculate_score", calculate_score_node, s))
    graph.add_node("conditional_routing", lambda s: _run_node("conditional_routing", conditional_routing_node, s))
    graph.add_node("retrieve_business_knowledge", lambda s: _run_node("retrieve_business_knowledge", retrieve_business_knowledge_node, s))
    graph.add_node("generate_recommendations", lambda s: _run_node("generate_recommendations", generate_recommendations_node, s))
    graph.add_node("generate_response_draft", lambda s: _run_node("generate_response_draft", generate_response_draft_node, s))
    graph.add_node("request_human_approval", lambda s: _run_node("request_human_approval", request_human_approval_node, s))

    graph.add_edge(START, "validate_lead")
    graph.add_edge("validate_lead", "analyze_lead")
    graph.add_edge("analyze_lead", "calculate_score")
    graph.add_edge("calculate_score", "conditional_routing")
    graph.add_edge("conditional_routing", "retrieve_business_knowledge")
    graph.add_edge("retrieve_business_knowledge", "generate_recommendations")
    graph.add_edge("generate_recommendations", "generate_response_draft")
    graph.add_edge("generate_response_draft", "request_human_approval")
    graph.add_edge("request_human_approval", END)

    checkpointer = get_langgraph_checkpointer()
    return graph.compile(checkpointer=checkpointer) if checkpointer else graph.compile()


def run_until_approval(initial_state: WorkflowState) -> WorkflowState:
    """Execute workflow nodes up to and including request_human_approval."""
    compiled = build_langgraph_app()
    if compiled is not None:
        config = {"configurable": {"thread_id": initial_state["thread_id"]}}
        return compiled.invoke(initial_state, config=config)

    state = dict(initial_state)
    for name, fn in (
        ("validate_lead", validate_lead_node),
        ("analyze_lead", analyze_lead_node),
        ("calculate_score", calculate_score_node),
        ("conditional_routing", conditional_routing_node),
        ("retrieve_business_knowledge", retrieve_business_knowledge_node),
        ("generate_recommendations", generate_recommendations_node),
        ("generate_response_draft", generate_response_draft_node),
        ("request_human_approval", request_human_approval_node),
    ):
        state = _run_node(name, fn, state)
    return state


def run_post_approval(state: WorkflowState, approved: bool) -> WorkflowState:
    """Resume workflow after a human approval or rejection decision."""
    if approved:
        state = _run_node("create_follow_up_task", create_follow_up_task_node, state)
    state = _run_node("finalize_workflow", finalize_workflow_node, state)
    return state

from typing import Dict

# Deterministic routing rules mapping (category, priority) -> route metadata
_ROUTE_MAP: Dict[str, Dict[str, str]] = {
    "sales:high": {
        "route_key": "sales_high",
        "proposed_action": "Prioritize consultation and prepare tailored proposal.",
    },
    "sales:medium": {
        "route_key": "sales_medium",
        "proposed_action": "Request missing project details and confirm budget/timeline.",
    },
    "sales:low": {
        "route_key": "sales_low",
        "proposed_action": "Send standard nurturing follow-up with service overview.",
    },
    "technical support": {
        "route_key": "technical_support",
        "proposed_action": "Collect error details and assign to technical support team.",
    },
    "billing": {
        "route_key": "billing",
        "proposed_action": "Review billing records and prepare account clarification.",
    },
    "partnership": {
        "route_key": "partnership",
        "proposed_action": "Schedule introductory partnership discussion.",
    },
    "general": {
        "route_key": "general",
        "proposed_action": "Request clarification to determine the appropriate next step.",
    },
}


def determine_route(category: str, priority: str) -> Dict[str, str]:
    """Deterministically select a workflow route based on validated category and priority."""
    cat = (category or "General").strip().lower()
    prio = (priority or "Medium").strip().lower()

    if cat == "sales":
        key = f"sales:{prio}" if prio in ("high", "medium", "low") else "sales:medium"
        return dict(_ROUTE_MAP[key])

    if cat in _ROUTE_MAP:
        return dict(_ROUTE_MAP[cat])

    return dict(_ROUTE_MAP["general"])

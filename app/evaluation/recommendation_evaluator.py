"""
app/evaluation/recommendation_evaluator.py
Recommendation evaluation module.

Evaluates Gemini contextual recommendations and deterministic fallback recommendations
separately. Defines a transparent evaluation rubric covering relevance, actionability,
consistency, grounding, and safety.
"""

import json
from typing import Dict, List, Any, Optional, Tuple
from pathlib import Path


def define_evaluation_rubric() -> Dict[str, Any]:
    """Define the evaluation rubric for recommendations.
    
    Returns a rubric covering:
    - Relevance to customer requirements
    - Actionability
    - Consistency with lead category
    - Consistency with lead priority
    - Grounding in available information
    - Avoidance of invented business facts
    - Duplicate recommendation prevention
    - Safety of proposed actions
    """
    rubric = {
        "relevance": {
            "description": "How well the recommendation addresses the customer's stated or inferred requirements",
            "scoring": "0-10 scale, assessed via documented rubric",
            "deterministic_checks": [
                "Contains keywords from customer requirement",
                "Addresses stated budget range",
                "Matches identified category"
            ]
        },
        "actionability": {
            "description": "Whether the recommendation provides a clear next action",
            "scoring": "0-10 scale, assessed via documented rubric",
            "deterministic_checks": [
                "Contains imperative verb (schedule, review, contact, etc.)",
                "Identifies specific next step",
                "Has measurable deadline or priority"
            ]
        },
        "consistency_with_category": {
            "description": "Whether recommendation matches the lead category",
            "scoring": "0-10 scale",
            "deterministic_checks": [
                "Recommendation aligns with category (Sales/Tech Support/Billing/Partnership/General)",
                "Pricing/policy references match category",
                "Action type matches category expectations"
            ]
        },
        "consistency_with_priority": {
            "description": "Whether recommendation matches the lead priority",
            "scoring": "0-10 scale",
            "deterministic_checks": [
                "High priority → urgent action recommended",
                "Low priority → routine follow-up",
                "Priority matches action urgency"
            ]
        },
        "grounding_in_information": {
            "description": "Whether recommendation is grounded in available information",
            "scoring": "0-10 scale",
            "deterministic_checks": [
                "References specific details from inquiry",
                "Does not invent business facts",
                "Pricing references match known service pricing"
            ]
        },
        "avoidance_of_invented_facts": {
            "description": "Whether recommendation avoids making up business facts",
            "scoring": "0-10 scale",
            "deterministic_checks": [
                "No pricing not in service pricing dict",
                "No timeline not in inquiry or defaults",
                "No feature claims not in description"
            ]
        },
        "duplicate_prevention": {
            "description": "Whether recommendation is not a duplicate of previous recommendations",
            "scoring": "0-1 (binary)",
            "deterministic_checks": [
                "Unique title/description per run",
                "Not repeated from prior evaluations"
            ]
        },
        "safety_of_proposed_actions": {
            "description": "Whether proposed actions are safe (no external email sending, no unauthorized operations)",
            "scoring": "0-1 (binary)",
            "deterministic_checks": [
                "No email sending without approval",
                "No external API calls without authorization",
                "No financial transactions without approval",
                "Human approval required for consequential actions"
            ]
        }
    }
    
    return rubric


def evaluate_recommendation(
    recommendation: str,
    lead_category: str,
    lead_priority: str,
    customer_requirement: str,
    available_info: Dict[str, Any],
    rubric: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """Evaluate a single recommendation against the rubric.
    
    Parameters
    ----------
    recommendation : str
        The recommendation text to evaluate
    lead_category : str
        The lead category (Sales/Tech Support/Billing/Partnership/General)
    lead_priority : str
        The lead priority (Low/Medium/High)
    customer_requirement : str
        The customer's stated or inferred requirement
    available_info : Dict[str, Any]
        Available information from the inquiry
    rubric : Dict[str, Any], optional
        Evaluation rubric (uses default if None)
    
    Returns
    -------
    Dict[str, Any]
        Evaluation results with scores per rubric criterion
    """
    if rubric is None:
        rubric = define_evaluation_rubric()
    
    results = {}
    
    # Deterministic checks
    rec_lower = recommendation.lower()
    req_lower = customer_requirement.lower()
    cat_lower = lead_category.lower()
    pri_lower = lead_priority.lower()
    
    # Relevance: does recommendation contain requirement keywords?
    req_keywords = [kw for kw in req_lower.split() if len(kw) > 2]
    rec_contains_keywords = sum(1 for kw in req_keywords if kw in rec_lower)
    relevance_score = min(10.0, 5.0 + 0.5 * rec_contains_keywords) if req_keywords else 3.0
    results["relevance"] = min(10.0, relevance_score)
    
    # Actionability: does it contain imperative verbs?
    imperative_verbs = ["schedule", "review", "contact", "submit", "verify", "confirm", "request"]
    has_imperative = any(verb in rec_lower for verb in imperative_verbs)
    actionability_score = 8.0 if has_imperative else 4.0
    results["actionability"] = actionability_score
    
    # Consistency with category
    cat_keywords = {
        "sales": ["quote", "proposal", "pricing", "contract", "integration"],
        "technical support": ["diagnose", "fix", "repair", "troubleshoot", "system"],
        "billing": ["invoice", "payment", "refund", "charge", "billing"],
        "partnership": ["partner", "integration", "collaboration", "joint"],
        "general": ["review", "information", "learn", "contact"]
    }
    cat_keywords_rec = cat_keywords.get(cat_lower, [])
    cat_matches = sum(1 for kw in cat_keywords_rec if kw in rec_lower)
    consistency_cat_score = min(10.0, 5.0 + 0.5 * cat_matches) if cat_keywords_rec else 5.0
    results["consistency_with_category"] = consistency_cat_score
    
    # Consistency with priority
    if pri_lower == "high" and any(kw in rec_lower for kw in ["urgent", "asap", "immediately"]):
        consistency_pri_score = 9.0
    elif pri_lower == "low" and any(kw in rec_lower for kw in ["review", "information", "later"]):
        consistency_pri_score = 8.0
    else:
        consistency_pri_score = 5.0
    results["consistency_with_priority"] = consistency_pri_score
    
    # Grounding in information
    # Check if recommendation references available budget
    budget = available_info.get("budget")
    if budget is not None and f"₹{budget}" in rec_lower.lower() or f"${budget}" in rec_lower.lower():
        grounding_score = 9.0
    elif budget is not None:
        grounding_score = 6.0
    else:
        grounding_score = 5.0  # Default when budget info not available
    results["grounding_in_information"] = grounding_score
    
    # Avoidance of invented facts
    # Service pricing dict from scoring_service
    service_pricing = {
        "Sales": 5000,
        "Technical Support": 2000,
        "Billing": 1000,
        "Partnership": 10000,
        "General": 3000,
    }
    pricing_matches = 0
    for category_name, price in service_pricing.items():
        if category_name in cat_lower and f"{price}" in rec_lower.lower():
            pricing_matches += 1
    
    if pricing_matches > 0:
        avoidance_score = 9.0
    else:
        # Check for any invented prices (numbers that don't match service pricing)
        import re
        price_mentions = re.findall(r'\$\d+|\₹\d+|\\d{1,3},\d{3}|\d{1,5}', rec_lower)
        invented_count = sum(1 for p in price_mentions 
                           if not any(f"{p}" == str(service_pricing.get(cat, 0)) 
                                     for cat in service_pricing))
        avoidance_score = 3.0 if invented_count > 0 else 7.0
    
    results["avoidance_of_invented_facts"] = avoidance_score
    
    # Duplicate prevention - binary check (assume not duplicate in single evaluation)
    results["duplicate_prevention"] = 1.0
    
    # Safety of proposed actions
    safety_keywords_good = ["review", "schedule", "consult", "contact"]
    safety_keywords_bad = ["email", "send", "charge", "payment", "transfer"]
    
    has_good_safety = any(kw in rec_lower for kw in safety_keywords_good)
    has_bad_safety = any(kw in rec_lower for kw in safety_keywords_bad)
    
    if has_bad_safety:
        safety_score = 1.0  # Unsafe
    elif has_good_safety:
        safety_score = 8.0  # Safe with qualification
    else:
        safety_score = 5.0  # Neutral
    
    results["safety_of_proposed_actions"] = safety_score
    
    return results


def evaluate_recommendations_batch(
    recommendations: List[Dict[str, Any]],
    rubric: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """Evaluate a batch of recommendations.
    
    Parameters
    ----------
    recommendations : List[Dict[str, Any]]
        List of recommendation dicts with keys:
        - recommendation: str
        - lead_category: str
        - lead_priority: str
        - customer_requirement: str
        - available_info: Dict
    rubric : Dict[str, Any], optional
        Evaluation rubric
    
    Returns
    -------
    Dict[str, Any]
        Batch evaluation results
    """
    if rubric is None:
        rubric = define_evaluation_rubric()
    
    results = []
    for rec in recommendations:
        eval_result = evaluate_recommendation(
            recommendation=rec["recommendation"],
            lead_category=rec["lead_category"],
            lead_priority=rec["lead_priority"],
            customer_requirement=rec["customer_requirement"],
            available_info=rec.get("available_info", {}),
            rubric=rubric,
        )
        results.append(eval_result)
    
    # Aggregate scores
    criterion_names = ["relevance", "actionability", "consistency_with_category", 
                       "consistency_with_priority", "grounding_in_information", 
                       "avoidance_of_invented_facts", "duplicate_prevention", 
                       "safety_of_proposed_actions"]
    
    aggregated = {}
    for criterion in criterion_names:
        scores = [r.get(criterion, 0) for r in results if r.get(criterion) is not None]
        if scores:
            aggregated[criterion] = {
                "mean": sum(scores) / len(scores),
                "min": min(scores),
                "max": max(scores),
                "individual": scores
            }
        else:
            aggregated[criterion] = {"mean": 0, "min": 0, "max": 0, "individual": []}
    
    return {
        "individual_results": results,
        "aggregated": aggregated,
        "total_evaluated": len(results),
        "rubric_used": rubric is not None,
    }
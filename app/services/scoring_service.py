import logging
from typing import Dict, Any, Optional, List

from app.schemas.lead_analysis import LeadAnalysis, safe_lead_analysis

logger = logging.getLogger(__name__)


# Configurable business rules - these are initial business rules, not empirically validated
SCORING_WEIGHTS = {
    "budget_suitability": 30,
    "requirement_clarity": 25,
    "purchase_intent": 25,
    "urgency": 20,
}

# Configurable pricing assumptions - service starting prices by category
SERVICE_PRICING = {
    "Sales": 5000,
    "Technical Support": 2000,
    "Billing": 1000,
    "Partnership": 10000,
    "General": 3000,
}

# Priority thresholds
PRIORITY_THRESHOLDS = {
    "Low": (0, 39),
    "Medium": (40, 69),
    "High": (70, 100),
}


def calculate_score(
    budget: Optional[float],
    currency: Optional[str],
    category: str,
    requirement: Optional[str],
    intent_signals: Dict[str, Any],
    urgency_signals: Dict[str, Any],
    service_pricing: Dict[str, int] = SERVICE_PRICING,
    weights: Dict[str, int] = SCORING_WEIGHTS,
) -> Dict[str, Any]:
    """
    Calculate a deterministic lead score between 0 and 100.

    Uses configurable business rules. The score is not a trained predictive model
    and does not predict actual conversion probability.

    Returns a dict with:
    - score: int (0-100)
    - priority: str (Low/Medium/High)
    - breakdown: dict with per-category scores
    - explanation: list of strings
    - unknown_signals: list of strings
    """
    unknown_signals: List[str] = []
    breakdown: Dict[str, int] = {}
    explanation: List[str] = []

    # ------------------------------------------------------------------
    # 1. Budget suitability   (max 30 points)
    # ------------------------------------------------------------------
    budget_score = 0
    budget_unknown = budget is None or currency is None

    if budget_unknown:
        budget_score = 0
        unknown_signals.append("budget_amount")
        explanation.append(
            "Budget information is unknown; scoring based on available data only."
        )
    else:
        # Get the expected starting price for this category
        expected_price = service_pricing.get(category, SERVICE_PRICING["General"])

        try:
            budget_val = float(budget)
        except (ValueError, TypeError):
            budget_val = 0
            unknown_signals.append("budget_format")
            explanation.append("Budget format could not be parsed; treated as zero.")

        if budget_val >= expected_price:
            budget_score = weights["budget_suitability"]
            explanation.append(
                f"The budget of {currency or ''} {budget or 0} meets or exceeds "
                f"the expected starting price of {currency or ''} {expected_price} for "
                f"{category.lower()}."
            )
        elif budget_val >= expected_price * 0.5:
            # Slightly below - medium score proportional to how close
            budget_score = int(weights["budget_suitability"] * (budget_val / expected_price))
            explanation.append(
                f"The budget of {currency or ''} {budget or 0} is slightly below "
                f"the expected starting price of {currency or ''} {expected_price} for "
                f"{category.lower()}."
            )
        else:
            # Substantially below
            budget_score = int(weights["budget_suitability"] * 0.5)
            explanation.append(
                f"The budget of {currency or ''} {budget or 0} is substantially below "
                f"the expected starting price of {currency or ''} {expected_price} for "
                f"{category.lower()}."
            )

    breakdown["budget_suitability"] = budget_score

    # ------------------------------------------------------------------
    # 2. Requirement clarity  (max 25 points)
    # ------------------------------------------------------------------
    requirement_score = 0

    if not requirement:
        requirement_score = 0
        unknown_signals.append("requirement_clarity")
        explanation.append(
            "No clear business requirement was found in the inquiry."
        )
    elif requirement.strip():
        # Check for key phrases indicating clarity
        req_lower = requirement.lower()
        clarity_indicators = [
            "need", "require", "want", "goal", "objective",
            "problem", "issue", "challenge", "solution",
            "scope", "features", "functionality",
        ]
        found_indicators = [kw for kw in clarity_indicators if kw in req_lower]

        if found_indicators:
            # Score proportional to number of indicators found (max 25)
            indicator_count = min(len(found_indicators), 5)
            requirement_score = int(weights["requirement_clarity"] * (indicator_count / 5))
            explanation.append(
                f"The requirement is clearly described with {indicator_count} "
                f"clarity indicator(s)."
            )
        else:
            # Basic check - if there's text, give partial credit
            requirement_score = int(weights["requirement_clarity"] * 0.4)
            explanation.append(
                "The requirement is present but lacks specific clarity indicators."
            )
    else:
        requirement_score = 0

    breakdown["requirement_clarity"] = requirement_score

    # ------------------------------------------------------------------
    # 3. Purchase intent      (max 25 points)
    # ------------------------------------------------------------------
    purchase_intent_score = 0

    # Use the existing classification/analysis intent field if available
    # Signals from the inquiry text
    intent_keywords_high = [
        "buy", "purchase", "quote", "proposal", "contract",
        "implement", "launch", "upgrade", "migrate",
    ]
    intent_keywords_medium = [
        "evaluate", "consider", "learn more", "features",
        "pricing", "capabilities", "requirements",
    ]
    intent_keywords_low = [
        "information", "general", "curious", "browsing",
        "no obligation", "just exploring",
    ]

    intent_text = " ".join(filter(None, [requirement or "", str(intent_signals.get("intent", ""))])).lower()

    high_matches = sum(1 for kw in intent_keywords_high if kw in intent_text)
    medium_matches = sum(1 for kw in intent_keywords_medium if kw in intent_text)
    low_matches = sum(1 for kw in intent_keywords_low if kw in intent_text)

    if high_matches > 0:
        purchase_intent_score = weights["purchase_intent"]
        explanation.append(
            "The customer has expressed clear purchase intent "
            f"( {high_matches} high-intent keyword(s) found)."
        )
    elif medium_matches > 0:
        purchase_intent_score = int(weights["purchase_intent"] * 0.7)
        explanation.append(
            "The customer is evaluating options with medium intent "
            f"( {medium_matches} medium-intent keyword(s) found)."
        )
    elif low_matches > 0:
        purchase_intent_score = 0
        explanation.append(
            "The customer appears to be browsing or gathering information "
            f"( {low_matches} low-intent keyword(s) found)."
        )
    else:
        # Default: medium if no clear signals but requirement exists
        if requirement:
            purchase_intent_score = int(weights["purchase_intent"] * 0.4)
            explanation.append(
                "Purchase intent could not be determined from the inquiry text; "
                "defaulting to medium."
            )
        else:
            purchase_intent_score = 0
            unknown_signals.append("purchase_intent")

    breakdown["purchase_intent"] = purchase_intent_score

    # ------------------------------------------------------------------
    # 4. Urgency              (max 20 points)
    # ------------------------------------------------------------------
    urgency_score = 0

    urgency_text = " ".join(filter(None, [requirement or "", str(urgency_signals.get("timeline", ""))])).lower()

    high_urgency_keywords = ["urgent", "asap", "immediately", "critical", "emergency", "this week"]
    medium_urgency_keywords = ["soon", "within", "month", "quarter", "planning"]
    low_urgency_keywords = ["later", "someday", "no timeline", "future", "unknown"]

    high_matches = sum(1 for kw in high_urgency_keywords if kw in urgency_text)
    medium_matches = sum(1 for kw in medium_urgency_keywords if kw in urgency_text)
    low_matches = sum(1 for kw in low_urgency_keywords if kw in urgency_text)

    if high_matches > 0:
        urgency_score = weights["urgency"]
        explanation.append(
            "The inquiry includes explicit urgency signals "
            f"( {high_matches} high-urgency keyword(s) found)."
        )
    elif medium_matches > 0:
        urgency_score = int(weights["urgency"] * 0.6)
        explanation.append(
            "The inquiry includes a moderate timeline "
            f"( {medium_matches} medium-urgency keyword(s) found)."
        )
    elif low_matches > 0:
        urgency_score = 0
        explanation.append(
            "No explicit urgency was detected; the lead has no stated timeline."
        )
    else:
        # Default: no stated timeline = low urgency score
        urgency_score = int(weights["urgency"] * 0.3)
        explanation.append(
            "No explicit urgency or timeline signals were detected."
        )

    breakdown["urgency"] = urgency_score

    # ------------------------------------------------------------------
    # 5. Compute total score and priority
    # ------------------------------------------------------------------
    total_score = sum(breakdown.values())

    # Ensure the total matches the sum of breakdown components
    # (it always does since we sum the individual components)
    priority = "Medium"
    for pname, (lo, hi) in PRIORITY_THRESHOLDS.items():
        if lo <= total_score <= hi:
            priority = pname
            break

    return {
        "lead_id": 0,  # Will be set by the caller
        "score": total_score,
        "priority": priority,
        "breakdown": breakdown,
        "explanation": explanation,
        "unknown_signals": unknown_signals,
    }


def score_lead(
    lead_id: int,
    analysis: Optional[LeadAnalysis],
    budget: Optional[float] = None,
    currency: Optional[str] = None,
    requirement: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Convenience function to score a lead using its Day 1 AI analysis.

    Extracts the necessary fields from the analysis and calls calculate_score().
    """
    # Extract fields from the analysis
    category = analysis.category if analysis else "General"
    intent_signals = {
        "intent": analysis.intent if analysis else "Low",
    } if analysis else {"intent": "Low"}

    urgency_signals = {
        "timeline": analysis.timeline if analysis else None,
    } if analysis else {"timeline": None}

    requirement_text = requirement or (analysis.requirement if analysis else None)

    result = calculate_score(
        budget=budget,
        currency=currency,
        category=category,
        requirement=requirement_text,
        intent_signals=intent_signals,
        urgency_signals=urgency_signals,
    )

    # Set the lead_id in the result
    result["lead_id"] = lead_id
    return result

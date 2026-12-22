from typing import Optional, Dict, Any, List

from app.schemas.lead_analysis import LeadAnalysis
from app.schemas.lead_score import LeadScore, Recommendation
from app.services.scoring_service import calculate_score


class RecommendationAgent:
    """
    Generates recommended next actions based on lead category,
    priority, score, missing information, and other factors.

    Uses deterministic rule-based recommendations wherever possible.
    Does not invent facts or duplicate follow-up recommendations.
    """

    # Recommendation rules - static class attribute
    _recommendation_rules = {
        # Sales category rules
        ("Sales", "High", "70-100"): (
            "Prepare a proposal and schedule a consultation.",
            "High-priority sales lead: customer has expressed purchase intent "
            "and budget is suitable. Prepare a proposal and schedule a consultation."
        ),
        ("Sales", "High", "40-69"): (
            "Send a detailed service overview and request a discovery call.",
            "Medium-high priority sales lead: budget and intent are moderate. "
            "Send service overview and request discovery call."
        ),
        ("Sales", "Medium", "40-69"): (
            "Request missing project details and budget clarification.",
            "Medium priority sales lead: follow up with specific questions."
        ),
        ("Sales", "Low", "0-39"): (
            "Send an introductory response and add to newsletter.",
            "Low priority sales lead: minimal follow-up, add to general outreach."
        ),

        # Technical Support category rules
        ("Technical Support", "High", "70-100"): (
            "Collect error details and request relevant screenshots/logs.",
            "High-priority technical support: urgent issue reported. "
            "Collect details and request logs."
        ),
        ("Technical Support", "Medium", "40-69"): (
            "Request more information about the issue and environment.",
            "Medium priority technical support: gather issue details."
        ),
        ("Technical Support", "Low", "0-39"): (
            "Send a acknowledgment message and request basic issue description.",
            "Low priority technical support: standard acknowledgment."
        ),

        # Billing category rules
        ("Billing", "High", "70-100"): (
            "Request invoice or transaction reference and review the issue.",
            "High-priority billing: significant billing issue. "
            "Request transaction references."
        ),
        ("Billing", "Medium", "40-69"): (
            "Request invoice details and review billing history.",
            "Medium priority billing: review history and request details."
        ),
        ("Billing", "Low", "0-39"): (
            "Send a polite inquiry referencing the charge.",
            "Low priority billing: standard inquiry."
        ),

        # Partnership category rules
        ("Partnership", "High", "70-100"): (
            "Request partnership proposal and schedule introductory discussion.",
            "High-priority partnership: strong interest. "
            "Request proposal and schedule discussion."
        ),
        ("Partnership", "Medium", "40-69"): (
            "Send an introductory email outlining potential collaboration areas.",
            "Medium priority partnership: initial interest. "
            "Send introductory email."
        ),
        ("Partnership", "Low", "0-39"): (
            "Add to partnership mailing list and send periodic updates.",
            "Low priority partnership: monitor and nurture."
        ),

        # General category rules
        ("General", "High", "70-100"): (
            "Route the inquiry to the appropriate department and request clarification.",
            "High-priority general: significant inquiry. "
            "Route and request clarification."
        ),
        ("General", "Medium", "40-69"): (
            "Send a response requesting more details about the inquiry.",
            "Medium priority general: follow up for more information."
        ),
        ("General", "Low", "0-39"): (
            "Send a generic acknowledgment and direct to self-service resources.",
            "Low priority general: minimal response, direct to resources."
        ),
    }

    def get_recommendation(
        self,
        category: str,
        priority: str,
        score: int,
        missing_information: List[str],
        budget: Optional[float] = None,
        purchase_intent: Optional[str] = None,
    ) -> Recommendation:
        """
        Generate a recommended next action based on lead properties.

        Rules are looked up by (category, priority, score_range).
        If no exact match is found, a default general recommendation is returned.
        """
        # Determine the score range
        if score >= 70:
            score_range = "70-100"
        elif score >= 40:
            score_range = "40-69"
        else:
            score_range = "0-39"

        # Look up rule
        rule_key = (category, priority, score_range)
        rule = self._recommendation_rules.get(rule_key)

        if rule:
            recommendation_text, reason = rule
        else:
            # Default fallback rule
            recommendation_text = (
                "Send a general inquiry response and request clarification."
            )
            reason = "No specific rule matched; defaulting to general inquiry response."

        # If there's missing information, append a note
        if missing_information:
            recommendation_text += f" Address missing information: {', '.join(missing_information)}."

        return Recommendation(
            lead_id=0,  # Will be set by caller
            category=category,
            priority=priority,
            score=score,
            recommendation=recommendation_text,
            reason=reason,
        )

    def get_recommendation_for_lead(
        self,
        lead_id: int,
    ) -> Optional[Recommendation]:
        """
        Generate a recommendation for a lead by retrieving its latest
        analysis and score.
        """
        from app.database.db import get_connection

        # Get the latest analysis
        with get_connection() as connection:
            row = connection.execute(
                "SELECT * FROM lead_analyses WHERE lead_id = ? ORDER BY id DESC LIMIT 1",
                (lead_id,),
            ).fetchone()

        if row is None:
            return None

        # Get the latest score
        score_row = connection.execute(
            """
            SELECT score, priority FROM lead_scores
            WHERE lead_id = ?
            ORDER BY id DESC LIMIT 1
            """,
            (lead_id,),
        ).fetchone()

        score = score_row[0] if score_row else 0
        priority = score_row[1] if score_row else "Medium"

        # Extract fields from the row dict
        analysis_dict = dict(row)
        category = analysis_dict["category"]
        missing_info = (
            analysis_dict["missing_information"] if isinstance(analysis_dict, dict) else []
        )
        budget = analysis_dict["budget"] if isinstance(analysis_dict, dict) else None

        return self.get_recommendation(
            category=category,
            priority=priority,
            score=score,
            missing_information=missing_info,
            budget=budget,
        )

    def get_recommendations_for_lead(
        self, lead_id: int
    ) -> Optional[Dict[str, Any]]:
        """
        Get full recommendation details for a lead.

        Returns a dict with recommendation, reason, and metadata.
        """
        rec = self.get_recommendation_for_lead(lead_id)
        if rec is None:
            return None

        return {
            "lead_id": rec.lead_id,
            "category": rec.category,
            "priority": rec.priority,
            "score": rec.score,
            "recommendation": rec.recommendation,
            "reason": rec.reason,
            "generated_at": rec.generated_at.isoformat()
            if hasattr(rec.generated_at, "isoformat")
            else str(rec.generated_at),
        }


# Singleton instance
_recommendation_agent: Optional[RecommendationAgent] = None


def get_recommendation_agent() -> RecommendationAgent:
    """Get the singleton recommendation agent instance."""
    global _recommendation_agent
    if _recommendation_agent is None:
        _recommendation_agent = RecommendationAgent()
    return _recommendation_agent
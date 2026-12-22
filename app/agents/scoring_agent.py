from typing import Optional, Dict, Any, List

from app.database.db import get_lead_by_id, get_connection
from app.schemas.lead_analysis import LeadAnalysis
from app.schemas.lead_score import LeadScore
from app.services.scoring_service import score_lead


class ScoringAgent:
    """
    Deterministic lead scoring agent.

    Responsibilities:
    - Retrieve existing lead information.
    - Retrieve the latest Day 1 AI analysis.
    - Apply deterministic scoring.
    - Generate an explanation for the score.
    - Return a validated Pydantic response.

    The numerical score is deterministic and reproducible.
    The LLM is not used to calculate the numerical score.
    The LLM may assist with explanations only if necessary,
    but the scoring result must remain deterministic.
    """

    def get_latest_analysis(self, lead_id: int) -> Optional[LeadAnalysis]:
        """Retrieve the latest analysis for a lead from the database."""
        from app.database.db import get_connection

        with get_connection() as connection:
            row = connection.execute(
                "SELECT * FROM lead_analyses WHERE lead_id = ? ORDER BY id DESC LIMIT 1",
                (lead_id,),
            ).fetchone()

        if row is None:
            return None

        return LeadAnalysis(**dict(row))

    def get_lead_info(self, lead_id: int) -> Optional[Dict[str, Any]]:
        """Retrieve basic lead information."""
        lead = get_lead_by_id(lead_id)
        return dict(lead) if lead else None

    def score_lead(self, lead_id: int) -> Dict[str, Any]:
        """
        Calculate and save a score for a lead.

        Retrieves the lead's AI analysis and applies deterministic scoring.
        Saves the score to the database and returns the structured result.
        """
        # Retrieve lead information
        lead_info = self.get_lead_info(lead_id)
        if lead_info is None:
            raise ValueError(f"Lead with id {lead_id} not found")

        # Retrieve the latest AI analysis
        analysis = self.get_latest_analysis(lead_id)

        # Extract fields needed for scoring
        budget = None
        currency = None
        requirement = None

        if analysis:
            budget = analysis.budget
            currency = analysis.currency
            requirement = analysis.requirement

        # Apply deterministic scoring
        result = score_lead(
            lead_id=lead_id,
            analysis=analysis,
            budget=budget,
            currency=currency,
            requirement=requirement,
        )

        # Save the score to the database
        self._save_score(lead_id, result)

        return result

    def _save_score(
        self, lead_id: int, result: Dict[str, Any]
    ) -> None:
        """Save the score to the lead_scores table."""
        from app.database.db import get_connection

        breakdown = result.get("breakdown", {})
        unknown_signals = result.get("unknown_signals", [])

        with get_connection() as connection:
            connection.execute(
                """
                INSERT INTO lead_scores
                (lead_id, score, priority, breakdown, explanation, unknown_signals)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    lead_id,
                    result.get("score"),
                    result.get("priority"),
                    str(breakdown),
                    result.get("explanation", []),
                    str(unknown_signals),
                ),
            )
            connection.commit()

    def get_latest_score(self, lead_id: int) -> Optional[Dict[str, Any]]:
        """Retrieve the latest score for a lead."""
        from app.database.db import get_connection

        with get_connection() as connection:
            row = connection.execute(
                """
                SELECT * FROM lead_scores
                WHERE lead_id = ?
                ORDER BY id DESC LIMIT 1
                """,
                (lead_id,),
            ).fetchone()

        if row is None:
            return None

        return {
            "id": row[0],
            "lead_id": row[1],
            "score": row[2],
            "priority": row[3],
            "breakdown": eval(row[4]) if row[4] else {},
            "explanation": row[5] if isinstance(row[5], list) else [],
            "unknown_signals": eval(row[6]) if row[6] else [],
            "analyzed_at": row[7],
        }


# Singleton instance
_scoring_agent: Optional[ScoringAgent] = None


def get_scoring_agent() -> ScoringAgent:
    """Get the singleton scoring agent instance."""
    global _scoring_agent
    if _scoring_agent is None:
        _scoring_agent = ScoringAgent()
    return _scoring_agent
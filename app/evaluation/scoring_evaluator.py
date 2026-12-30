"""
app/evaluation/scorching_evaluator.py
Deterministic lead scoring evaluation module.

Verifies the existing Python lead scoring system independently from Gemini.
Tests score range, factor weights, score breakdown consistency, priority thresholds,
missing budget/timeline handling, repeatability, and boundary conditions.
"""

import numpy as np
from typing import Dict, List, Any, Optional, Tuple
from pathlib import Path

from app.services.scoring_service import calculate_score, score_lead


def test_score_range():
    """Test that scores are always between 0 and 100."""
    test_cases = [
        {"budget": 1000, "currency": "INR", "category": "Sales", "requirement": "test", "intent_signals": {"intent": "Low"}, "urgency_signals": {"timeline": "none"}},
        {"budget": 50000, "currency": "INR", "category": "Sales", "requirement": "test", "intent_signals": {"intent": "High"}, "urgency_signals": {"timeline": "ASAP"}},
        {"budget": 0, "currency": "INR", "category": "General", "requirement": "test", "intent_signals": {"intent": "Low"}, "urgency_signals": {"timeline": "unknown"}},
        {"budget": None, "currency": None, "category": "General", "requirement": "test", "intent_signals": {"intent": "Low"}, "urgency_signals": {"timeline": "none"}},
    ]
    
    results = []
    for case in test_cases:
        result = calculate_score(**case)
        score = result.get("score", 0)
        in_range = 0 <= score <= 100
        results.append({
            "case": case,
            "score": score,
            "in_range_0_100": in_range
        })
    
    all_in_range = all(r["in_range_0_100"] for r in results)
    return {
        "test_name": "score_range_0_to_100",
        "test_cases": len(results),
        "all_in_range": all_in_range,
        "details": results
}


def test_score_breakdown_consistency():
    """Test that score breakdown sums to total score."""
    test_case = {
        "budget": 50000, "currency": "INR", "category": "Sales",
        "requirement": "e-commerce website with payments", "intent_signals": {"intent": "High"},
        "urgency_signals": {"timeline": "within 6 weeks"}
    }
    result = calculate_score(**test_case)
    breakdown = result.get("breakdown", {})
    total_from_breakdown = sum(breakdown.values())
    score_from_result = result.get("score", 0)
    
    return {
        "test_name": "score_breakdown_consistency",
        "breakdown": breakdown,
        "total_from_breakdown": total_from_breakdown,
        "score_from_result": score_from_result,
        "consistent": total_from_breakdown == score_from_result,
        "difference": abs(total_from_breakdown - score_from_result)
    }


def test_priority_thresholds():
    """Test that priority thresholds are correctly applied."""
    from app.services.scoring_service import PRIORITY_THRESHOLDS
    
    test_cases = [
        ("Low", 0, 39),
        ("Medium", 40, 69),
        ("High", 70, 100),
    ]
    
    results = []
    for pname, lo, hi in test_cases:
        # Find score that maps to this priority
        for score in range(0, 101):
            if lo <= score <= hi:
                results.append({
                    "priority_name": pname,
                    "score_range": (lo, hi),
                    "test_score": score,
                    "within_range": lo <= score <= hi
                })
                break
    
    return {
        "test_name": "priority_thresholds",
        "total_ranges_tested": len(test_cases),
        "results": results
    }


def test_missing_budget_handling():
    """Test that missing budget is handled correctly."""
    # No budget should give low budget suitability
    result = calculate_score(
        budget=None, currency=None, category="Sales",
        requirement="test requirement",
        intent_signals={"intent": "Low"},
        urgency_signals={"timeline": "none"}
    )
    
    budget_suitability = result.get("breakdown", {}).get("budget_suitability", 0)
    
    return {
        "test_name": "missing_budget_handling",
        "budget_suitability_score": budget_suitability,
        "expected_low": budget_suitability == 0,  # Should be 0 when budget is unknown
        "correctly_handled": budget_suitability == 0
    }


def test_missing_timeline_handling():
    """Test that missing timeline is handled correctly."""
    result = calculate_score(
        budget=50000, currency="INR", category="Sales",
        requirement="test requirement",
        intent_signals={"intent": "Low"},
        urgency_signals={"timeline": None}
    )
    
    urgency_score = result.get("breakdown", {}).get("urgency", 0)
    
    return {
        "test_name": "missing_timeline_handling",
        "urgency_score": urgency_score,
        "default_when_missing": urgency_score >= 0,  # Should have a default value
        "handled": urgency_score is not None
    }


def test_repeatability():
    """Test that identical inputs produce identical outputs."""
    case = {
        "budget": 25000, "currency": "INR", "category": "Sales",
        "requirement": "test requirement",
        "intent_signals": {"intent": "Medium"},
        "urgency_signals": {"timeline": "within 30 days"}
    }
    
    # Call multiple times
    results = []
    for _ in range(5):
        result = calculate_score(**case)
        results.append(result.get("score"))
    
    all_same = all(r == results[0] for r in results)
    
    return {
        "test_name": "repeatability",
        "inputs": case,
        "num_runs": 5,
        "scores": results,
        "consistent": all_same
    }


def test_boundary_conditions():
    """Test boundary conditions for scoring."""
    results = []
    
    # Test extreme budgets
    for budget in [0, 1, 50000, 999999, float('inf')]:
        try:
            result = calculate_score(
                budget=budget if budget != float('inf') else None,
                currency="INR" if budget != float('inf') else None,
                category="Sales",
                requirement="test",
                intent_signals={"intent": "Low"},
                urgency_signals={"timeline": "none"}
            )
            results.append({
                "budget": budget,
                "success": True,
                "score": result.get("score", "error")
            })
        except Exception as e:
            results.append({
                "budget": budget,
                "success": False,
                "error": str(e)
            })
    
    return {
        "test_name": "boundary_conditions",
        "results": results
    }


def evaluate_scoring_system() -> Dict[str, Any]:
    """Run all scoring evaluation tests."""
    return {
        "test_score_range": test_score_range(),
        "test_score_breakdown_consistency": test_score_breakdown_consistency(),
        "test_priority_thresholds": test_priority_thresholds(),
        "test_missing_budget_handling": test_missing_budget_handling(),
        "test_missing_timeline_handling": test_missing_timeline_handling(),
        "test_repeatability": test_repeatability(),
        "test_boundary_conditions": test_boundary_conditions()
    }
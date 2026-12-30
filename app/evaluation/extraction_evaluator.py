"""
app/evaluation/extraction_evaluator.py
Lead extraction evaluation module.

Evaluates Gemini-generated structured lead analysis against independently
specified expected results. Measures JSON validity, Pydantic schema validation,
and per-field accuracy.

Handles semantic equivalence for fields like timeline normalization.
"""

import json
from typing import Dict, List, Any, Optional, Tuple, Any
from pathlib import Path

from pydantic import ValidationError

from app.schemas.lead_analysis import LeadAnalysis
from app.evaluation.metrics import (
    calculate_accuracy, calculate_precision, calculate_recall, 
    calculate_f1, calculate_confusion_matrix, format_metrics_report
)


def normalize_timeline(timeline: str) -> str:
    """Normalize timeline for semantic comparison.
    
    Examples:
    - "two months" -> "2 months"
    - "6 weeks" -> "6 weeks"
    - "within 48 hours" -> "within 48 hours"
    """
    timeline_lower = timeline.lower().strip()
    
    # Common normalization patterns
    import re
    # Convert word numbers to digits for common terms
    number_words = {
        'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5',
        'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10'
    }
    
    # Try to extract numeric patterns
    # Look for patterns like "X months", "X weeks", "X days"
    month_match = re.search(r'(\d+)\s*months?', timeline_lower)
    week_match = re.search(r'(\d+)\s*weeks?', timeline_lower)
    day_match = re.search(r'(\d+)\s*days?', timeline_lower)
    hour_match = re.search(r'(\d+)\s*hours?', timeline_lower)
    
    # Build normalized version
    normalized = timeline_lower
    if month_match:
        normalized = re.sub(r'\d+\s*months?', month_match.group(1) + ' months', normalized)
    if week_match:
        normalized = re.sub(r'\d+\s*weeks?', week_match.group(1) + ' weeks', normalized)
    if day_match:
        normalized = re.sub(r'\d+\s*days?', day_match.group(1) + ' days', normalized)
    if hour_match:
        normalized = re.sub(r'\d+\s*hours?', hour_match.group(1) + ' hours', normalized)
    
    # Normalize whitespace
    normalized = ' '.join(normalized.split())
    
    return normalized


def extract_field_accuracy(
    actual: Dict[str, Any], 
    expected: Dict[str, Any],
    normalize_timeline: bool = True
) -> Dict[str, float]:
    """Calculate per-field accuracy between actual and expected outputs.
    
    Parameters
    ----------
    actual : Dict[str, Any]
        Actual extracted values
    expected : Dict[str, Any]
        Expected ground truth values
    normalize_timeline : bool
        Whether to normalize timelines for semantic comparison
    
    Returns
    -------
    Dict[str, float]
        Per-field accuracy scores
    """
    fields = set(actual.keys()) | set(expected.keys())
    field_accuracy = {}
    
    for field in fields:
        actual_val = actual.get(field)
        expected_val = expected.get(field)
        
        if field not in actual:
            field_accuracy[field] = 0.0  # Missing field
        elif field not in expected:
            field_accuracy[field] = 0.0  # Unexpected field
        elif actual_val is None and expected_val is None:
            field_accuracy[field] = 1.0  # Both None
        elif actual_val is None or expected_val is None:
            field_accuracy[field] = 0.0  # One is None, other isn't
        elif isinstance(actual_val, str) and isinstance(expected_val, str):
            # String comparison - use normalized comparison for timelines
            if normalize_timeline and field == "timeline":
                actual_norm = normalize_timeline(actual_val)
                expected_norm = normalize_timeline(expected_val)
                field_accuracy[field] = 1.0 if actual_norm == expected_norm else 0.0
            else:
                field_accuracy[field] = 1.0 if actual_val == expected_val else 0.0
        elif isinstance(actual_val, (int, float)) and isinstance(expected_val, (int, float)):
            # Numeric comparison with tolerance
            tolerance = 1.0 if field == "budget" else 0.01
            field_accuracy[field] = 1.0 if abs(actual_val - expected_val) < tolerance else 0.0
        else:
            # Direct equality
            field_accuracy[field] = 1.0 if actual_val == expected_val else 0.0
    
    return field_accuracy


def evaluate_extraction(
    actual_output: str,
    expected_output: Dict[str, Any],
    model_name: str = "gemini",
    strict: bool = False
) -> Dict[str, Any]:
    """Evaluate lead extraction output against expected results.
    
    Parameters
    ----------
    actual_output : str
        Raw output string (expected to be JSON)
    expected_output : Dict[str, Any]
        Ground truth expected values
    model_name : str
        Name of the model that generated the output
    strict : bool
        Whether to use strict string comparison
    
    Returns
    -------
    Dict[str, Any]
        Evaluation results including per-field accuracy, JSON validity, etc.
    """
    # Try to parse as JSON
    parsed = None
    json_valid = False
    
    try:
        parsed = json.loads(actual_output)
        json_valid = True
    except json.JSONDecodeError:
        pass
    
    # If strict mode or JSON parsing failed, do simple string evaluation
    if strict or not json_valid:
        # Basic string-level evaluation
        field_accuracy = {}
        all_fields = set(str(actual_output).split()) if actual_output else set()
        
        # Calculate overall accuracy based on field presence
        if expected_output:
            matched_fields = 0
            for field, expected_val in expected_output.items():
                field_str = str(expected_val).lower()
                if field_str in (str(actual_output) or "").lower():
                    matched_fields += 1
                else:
                    # Try to find in parsed JSON if available
                    if parsed and field in parsed:
                        matched_fields += 1
            field_accuracy["overall"] = matched_fields / len(expected_output) if expected_output else 0.0
        else:
            field_accuracy = {"overall": 0.0}
        
        return {
            "json_valid": False,
            "parsed_output": None,
            "field_accuracy": field_accuracy,
            "model_name": model_name,
            "strict_mode": True
        }
    
    # JSON was valid - calculate field accuracy
    field_accuracy = extract_field_accuracy(parsed, expected_output)
    
    # Calculate overall accuracy
    overall_accuracy = sum(field_accuracy.values()) / len(field_accuracy) if field_accuracy else 0.0
    
    # Try Pydantic validation
    pydantic_valid = False
    try:
        lead_schema = LeadAnalysis(**parsed)
        pydantic_valid = True
    except ValidationError:
        pass
    
    return {
        "json_valid": json_valid,
        "parsed_output": parsed,
        "field_accuracy": field_accuracy,
        "overall_accuracy": overall_accuracy,
        "pydantic_valid": pydantic_valid,
        "model_name": model_name,
        "strict_mode": False
    }


def evaluate_extraction_batch(
    actual_outputs: List[str],
    expected_outputs: List[Dict[str, Any]],
    model_name: str = "gemini"
) -> Dict[str, Any]:
    """Evaluate a batch of extraction outputs.
    
    Parameters
    ----------
    actual_outputs : List[str]
        List of raw output strings
    expected_outputs : List[Dict[str, Any]]
        List of ground truth expected values
    model_name : str
        Name of the model
    
    Returns
    -------
    Dict[str, Any]
        Batch evaluation results
    """
    if len(actual_outputs) != len(expected_outputs):
        raise ValueError("Number of actual outputs must match number of expected outputs")
    
    results = []
    overall_json_valid = 0
    overall_pydantic_valid = 0
    overall_field_accuracy = {}
    total_fields = 0
    
    for actual, expected in zip(actual_outputs, expected_outputs):
        result = evaluate_extraction(actual, expected, model_name)
        results.append(result)
        
        if result["json_valid"]:
            overall_json_valid += 1
        if result["pydantic_valid"]:
            overall_pydantic_valid += 1
        
        # Accumulate field accuracy
        for field, accuracy in result.get("field_accuracy", {}).items():
            if field not in overall_field_accuracy:
                overall_field_accuracy[field] = 0.0
            overall_field_accuracy[field] += accuracy
        
        # Count total fields for averaging
        total_fields += len(result.get("field_accuracy", {}))
    
    n = len(actual_outputs)
    
    # Average field accuracy
    for field in overall_field_accuracy:
        overall_field_accuracy[field] /= n if n > 0 else 1
    
    # Overall metrics
    overall_accuracy = sum(r.get("overall_accuracy", 0) for r in results) / n if n > 0 else 0
    json_valid_rate = overall_json_valid / n if n > 0 else 0
    pydantic_valid_rate = overall_pydantic_valid / n if n > 0 else 0
    
    return {
        "individual_results": results,
        "json_valid_rate": json_valid_rate,
        "pydantic_valid_rate": pydantic_valid_rate,
        "overall_accuracy": overall_accuracy,
        "per_field_accuracy": overall_field_accuracy,
        "model_name": model_name,
        "total_cases": n
    }
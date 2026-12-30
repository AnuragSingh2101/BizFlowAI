"""
app/evaluation/classification_evaluator.py
Classification evaluation module.

Evaluates Gemini lead classification component using scikit-learn or equivalent
deterministic metric implementations. Calculates accuracy, precision, recall,
F1-score, confusion matrix, and per-class metrics.

Keeps category and priority metrics separate as specified.
"""

import numpy as np
from typing import Dict, List, Any, Optional, Tuple
from collections import Counter

from app.evaluation.metrics import (
    calculate_accuracy, calculate_precision, calculate_recall,
    calculate_f1, calculate_confusion_matrix
)


def evaluate_classification(
    y_true: List[str],
    y_pred: List[str],
    category_names: Optional[List[str]] = None,
    include_priority: bool = False,
    priority_true: Optional[List[str]] = None,
    priority_pred: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """Evaluate classification performance.
    
    Parameters
    ----------
    y_true : List[str]
        Ground truth labels
    y_pred : List[str]
        Predicted labels
    category_names : List[str], optional
        Names of categories in order for confusion matrix
    include_priority : bool
        Whether to include priority evaluation
    priority_true : List[str], optional
        True priority labels
    priority_pred : List[str], optional
        Predicted priority labels
    
    Returns
    -------
    Dict[str, Any]
        Evaluation results including all requested metrics
    """
    # Basic classification metrics
    accuracy = calculate_accuracy(y_true, y_pred)
    precision_macro = calculate_precision(y_true, y_pred, average="macro")
    recall_macro = calculate_recall(y_true, y_pred, average="macro")
    f1_macro = calculate_f1(y_true, y_pred, average="macro")
    f1_weighted = calculate_f1(y_true, y_pred, average="weighted")
    confusion_mat = calculate_confusion_matrix(y_true, y_pred, classes=category_names)
    
    results = {
        "accuracy": accuracy,
        "precision_macro": precision_macro,
        "recall_macro": recall_macro,
        "f1_macro": f1_macro,
        "f1_weighted": f1_weighted,
        "confusion_matrix": confusion_mat,
        "category_names": category_names or [],
    }
    
    # Per-class metrics
    all_classes = set(y_true) | set(y_pred)
    per_class = {}
    for cls in all_classes:
        true_pos = sum(1 for t, p in zip(y_true, y_pred) if t == cls and p == cls)
        false_pos = sum(1 for t, p in zip(y_true, y_pred) if t != cls and p == cls)
        false_neg = sum(1 for t, p in zip(y_true, y_pred) if t == cls and p != cls)
        
        precision_cls = true_pos / (true_pos + false_pos) if (true_pos + false_pos) > 0 else 0.0
        recall_cls = true_pos / (true_pos + false_neg) if (true_pos + false_neg) > 0 else 0.0
        f1_cls = 2 * precision_cls * recall_cls / (precision_cls + recall_cls) if (precision_cls + recall_cls) > 0 else 0.0
        
        per_class[cls] = {
            "precision": precision_cls,
            "recall": recall_cls,
            "f1": f1_cls,
            "support": y_true.count(cls),
    }
    
    results["per_class"] = per_class
    
    # Priority metrics if requested
    if include_priority and priority_true and priority_pred:
        priority_accuracy = calculate_accuracy(priority_true, priority_pred)
        priority_precision = calculate_precision(priority_true, priority_pred, average="macro")
        priority_recall = calculate_recall(priority_true, priority_pred, average="macro")
        priority_f1 = calculate_f1(priority_true, priority_pred, average="macro")
        
        results["priority_metrics"] = {
            "accuracy": priority_accuracy,
            "precision_macro": priority_precision,
            "recall_macro": priority_recall,
            "f1_macro": priority_f1,
        }
    else:
        results["priority_metrics"] = None
    
    return results


def evaluate_classification_batch(
    all_y_true: Dict[str, List[str]],
    all_y_pred: Dict[str, List[str]],
    category_names: Optional[Dict[str, List[str]]] = None,
) -> Dict[str, Dict[str, Any]]:
    """Evaluate classification for multiple categories/batches.
    
    Parameters
    ----------
    all_y_true : Dict[str, List[str]]
        Dictionary mapping category/eval_name to true labels
    all_y_pred : Dict[str, List[str]]
        Dictionary mapping category/eval_name to predicted labels
    category_names : Dict[str, List[str]], optional
        Dictionary mapping category/eval_name to category names
    
    Returns
    -------
    Dict[str, Dict[str, Any]]
        Dictionary of evaluation results per category/eval_name
    """
    results = {}
    for name in all_y_true:
        cat_names = category_names.get(name) if category_names else None
        results[name] = evaluate_classification(
            all_y_true[name],
            all_y_pred[name],
            category_names=cat_names,
        )
    return results


def format_classification_report(
    results: Dict[str, Any],
    title: str = "Classification Evaluation Report"
) -> str:
    """Format classification evaluation results as a readable report.
    
    Parameters
    ----------
    results : Dict[str, Any]
        Evaluation results dictionary
    title : str
        Report title
    
    Returns
    -------
    str
        Formatted report string
    """
    lines = [f"={title}="]
    lines.append("=" * len(title))
    
    # Overall metrics
    lines.append("\n--- Overall Metrics ---")
    if "accuracy" in results:
        lines.append(f"  Accuracy: {results['accuracy']:.4f}")
    if "precision_macro" in results:
        lines.append(f"  Precision (Macro): {results['precision_macro']:.4f}")
    if "recall_macro" in results:
        lines.append(f"  Recall (Macro): {results['recall_macro']:.4f}")
    if "f1_macro" in results:
        lines.append(f"  F1 (Macro): {results['f1_macro']:.4f}")
    if "f1_weighted" in results:
        lines.append(f"  F1 (Weighted): {results['f1_weighted']:.4f}")
    
    # Per-class metrics
    if "per_class" in results:
        lines.append("\n--- Per-Class Metrics ---")
        for cls, metrics in results["per_class"].items():
            lines.append(f"  {cls}:")
            lines.append(f"    Precision: {metrics['precision']:.4f}")
            lines.append(f"    Recall: {metrics['recall']:.4f}")
            lines.append(f"    F1: {metrics['f1']:.4f}")
            lines.append(f"    Support: {metrics['support']}")
    
    # Confusion matrix
    if "confusion_matrix" in results and results["confusion_matrix"]:
        lines.append("\n--- Confusion Matrix ---")
        cm = results["confusion_matrix"]
        class_names = results.get("category_names", list(cm.keys()))
        # Header
        header = "      " + " ".join(f"{:>8}" .format(cn) for cn in class_names)
        lines.append(header)
        for row_cls in class_names:
            row = f"{row_cls}: " + " ".join(f"{cm[row_cls].get(col, 0):>8}" for col in class_names)
            lines.append(row)
    
    # Priority metrics
    if results.get("priority_metrics"):
        lines.append("\n--- Priority Metrics ---")
        pm = results["priority_metrics"]
        lines.append(f"  Accuracy: {pm['accuracy']:.4f}")
        lines.append(f"  Precision (Macro): {pm['precision_macro']:.4f}")
        lines.append(f"  Recall (Macro): {pm['recall_macro']:.4f}")
        lines.append(f"  F1 (Macro): {pm['f1_macro']:.4f}")
    
    lines.append("")
    return "\n".join(lines)
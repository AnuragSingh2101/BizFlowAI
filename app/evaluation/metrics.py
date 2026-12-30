"""
app/evaluation/metrics.py
Core metric calculation functions for evaluation.

Provides deterministic metric calculations using scikit-learn or equivalent
implementations. All metrics are calculated against independently specified
expected results, not model-generated predictions.
"""

import numpy as np
from typing import Dict, List, Any, Optional, Tuple


def calculate_accuracy(y_true: List[Any], y_pred: List[Any]) -> float:
    """Calculate accuracy score.
    
    Parameters
    ----------
    y_true : List[Any]
        Ground truth labels
    y_pred : List[Any]
        Predicted labels
    
    Returns
    -------
    float
        Accuracy score (correct / total)
    """
    if not y_true and not y_pred:
        return 1.0
    if not y_true or not y_pred:
        return 0.0
    correct = sum(1 for t, p in zip(y_true, y_pred) if t == p)
    return correct / len(y_true)


def calculate_precision(y_true: List[Any], y_pred: List[Any], average: str = "macro") -> float:
    """Calculate precision score.
    
    Parameters
    ----------
    y_true : List[Any]
        Ground truth labels
    y_pred : List[Any]
        Predicted labels
    average : str
        averaging method: 'macro', 'weighted', or None for per-class
    
    Returns
    -------
    float
        Precision score
    """
    if not y_true and not y_pred:
        return 1.0
    if not y_true or not y_pred:
        return 0.0
    
    # Get unique classes
    all_classes = set(y_true) | set(y_pred)
    
    if average == "macro":
        # Unweighted mean of precision per class
        recalls = []
        for cls in all_classes:
            true_pos = sum(1 for t, p in zip(y_true, y_pred) if t == cls and p == cls)
            false_pos = sum(1 for t, p in zip(y_true, y_pred) if t != cls and p == cls)
            if true_pos + false_pos == 0:
                recalls.append(0.0)
            else:
                recalls.append(true_pos / (true_pos + false_pos))
        if not recalls:
            return 0.0
        return np.mean(recalls)
    
    elif average == "weighted":
        # Weighted by true class frequencies
        true_counts = {}
        for t in y_true:
            true_counts[t] = true_counts.get(t, 0) + 1
        
        precisions = []
        for cls in all_classes:
            true_pos = sum(1 for t, p in zip(y_true, y_pred) if t == cls and p == cls)
            false_pos = sum(1 for t, p in zip(y_true, y_pred) if t != cls and p == cls)
            if true_pos + false_pos == 0:
                precisions.append(0.0)
            else:
                precisions.append(true_pos / (true_pos + false_pos))
        
        if not precisions:
            return 0.0
        
        weighted_sum = 0.0
        total_count = sum(true_counts.values())
        for cls in all_classes:
            weighted_sum += precisions[list(all_classes).index(cls)] * true_counts.get(cls, 0)
        
        return weighted_sum / total_count if total_count > 0 else 0.0
    
    return 0.0


def calculate_recall(y_true: List[Any], y_pred: List[Any], average: str = "macro") -> float:
    """Calculate recall score.
    
    Parameters
    ----------
    y_true : List[Any]
        Ground truth labels
    y_pred : List[Any]
        Predicted labels
    average : str
        averaging method: 'macro', 'weighted', or None for per-class
    
    Returns
    -------
    float
        Recall score
    """
    if not y_true and not y_pred:
        return 1.0
    if not y_true or not y_pred:
        return 0.0
    
    # Get unique classes
    all_classes = set(y_true) | set(y_pred)
    
    if average == "macro":
        # Unweighted mean of recall per class
        recalls = []
        for cls in all_classes:
            true_pos = sum(1 for t, p in zip(y_true, y_pred) if t == cls and p == cls)
            false_neg = sum(1 for t, p in zip(y_true, y_pred) if t == cls and p != cls)
            if true_pos + false_neg == 0:
                recalls.append(0.0)
            else:
                recalls.append(true_pos / (true_pos + false_neg))
        if not recalls:
            return 0.0
        return np.mean(recalls)
    
    elif average == "weighted":
        # Weighted by true class frequencies
        true_counts = {}
        for t in y_true:
            true_counts[t] = true_counts.get(t, 0) + 1
        
        recalls = []
        for cls in all_classes:
            true_pos = sum(1 for t, p in zip(y_true, y_pred) if t == cls and p == cls)
            false_neg = sum(1 for t, p in zip(y_true, y_pred) if t == cls and p != cls)
            if true_pos + false_neg == 0:
                recalls.append(0.0)
            else:
                recalls.append(true_pos / (true_pos + false_neg))
        
        if not recalls:
            return 0.0
        
        weighted_sum = 0.0
        total_count = sum(true_counts.values())
        for cls in all_classes:
            weighted_sum += recalls[list(all_classes).index(cls)] * true_counts.get(cls, 0)
        
        return weighted_sum / total_count if total_count > 0 else 0.0
    
    return 0.0


def calculate_f1(y_true: List[Any], y_pred: List[Any], average: str = "macro") -> float:
    """Calculate F1 score.
    
    Parameters
    ----------
    y_true : List[Any]
        Ground truth labels
    y_pred : List[Any]
        Predicted labels
    average : str
        averaging method: 'macro', 'weighted', or None for per-class
    
    Returns
    -------
    float
        F1 score
    """
    precision = calculate_precision(y_true, y_pred, average="macro" if average else None)
    recall = calculate_recall(y_true, y_pred, average="macro" if average else None)
    
    if precision + recall == 0:
        return 0.0
    return 2 * precision * recall / (precision + recall)


def calculate_confusion_matrix(y_true: List[Any], y_pred: List[Any], 
                                classes: Optional[List[Any]] = None) -> Dict[str, Dict[str, int]]:
    """Calculate confusion matrix.
    
    Parameters
    ----------
    y_true : List[Any]
        Ground truth labels
    y_pred : List[Any]
        Predicted labels
    classes : List[Any], optional
        List of class labels in order
    
    Returns
    -------
    Dict[str, Dict[str, int]]
        Confusion matrix as nested dictionary
    """
    if not classes:
        all_classes = sorted(set(y_true) | set(y_pred))
    else:
        all_classes = classes
    
    matrix = {}
    for cls in all_classes:
        matrix[cls] = {}
        for other_cls in all_classes:
            matrix[cls][other_cls] = 0
    
    for t, p in zip(y_true, y_pred):
        matrix[t][p] = matrix[t].get(p, 0) + 1
    
    return matrix


def calculate_hit_rate_at_k(retrieved: List[List[int]], relevant: List[List[int]], k: int = 1) -> float:
    """Calculate Hit Rate @ K.
    
    Parameters
    ----------
    retrieved : List[List[int]]
        List of retrieved item IDs for each query
    relevant : List[List[int]]
        List of relevant item IDs for each query
    k : int
        Cutoff value
    
    Returns
    -------
    float
        Hit rate at K
    """
    hits = 0
    for r, rel in zip(retrieved, relevant):
        retrieved_k = r[:k]
        if any(item in retrieved_k for item in rel):
            hits += 1
    return hits / len(retrieved) if retrieved else 1.0


def mean_reciprocal_rank(retrieved: List[List[int]], relevant: List[List[int]]) -> float:
    """Calculate Mean Reciprocal Rank.
    
    Parameters
    ----------
    retrieved : List[List[int]]
        List of retrieved item IDs for each query (ranked order)
    relevant : List[List[int]]
        List of relevant item IDs for each query
    
    Returns
    -------
    float
        MRR score
    """
    rrs = []
    for r, rel in zip(retrieved, relevant):
        for rank, item in enumerate(r, 1):
            if item in rel:
                rrs.append(1.0 / rank)
                break
        else:
            rrs.append(0.0)
    return np.mean(rrs) if rrs else 0.0


def format_metrics_report(metrics: Dict[str, Any], title: str = "Evaluation Report") -> str:
    """Format metrics as a readable report.
    
    Parameters
    ----------
    metrics : Dict[str, Any]
        Metrics dictionary
    title : str
        Report title
    
    Returns
    -------
    str
        Formatted report string
    """
    lines = [f"={title}="]
    lines.append("=" * len(title))
    for key, value in metrics.items():
        if isinstance(value, float):
            lines.append(f"  {key}: {value:.4f}")
        else:
            lines.append(f"  {key}: {value}")
    lines.append("")
    return "\n".join(lines)
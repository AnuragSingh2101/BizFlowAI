"""
app/evaluation/dataset_loader.py
Evaluation dataset loading and management.

Loads synthetic evaluation cases from JSON files, provides iteration,
splitting, and version tracking. Supports both mock/live modes.

Each evaluation case must contain:
- case_id: Unique identifier
- category: Evaluation category
- input_data: Input data for the evaluation
- expected_output: Expected output or evaluation criteria
- difficulty_level: Difficulty level (easy, medium, hard)
- description: Description of failure condition being tested
"""

import json
import os
import hashlib
from typing import Dict, List, Any, Optional, Tuple
from pathlib import Path


class EvaluationCase:
    """Represents a single evaluation case."""
    
    def __init__(self, case_id: str, category: str, input_data: Dict[str, Any],
                 expected_output: Dict[str, Any], difficulty_level: str,
                 description: str):
        self.case_id = case_id
        self.category = category
        self.input_data = input_data
        self.expected_output = expected_output
        self.difficulty_level = difficulty_level
        self.description = description
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for JSON serialization."""
        return {
            "case_id": self.case_id,
            "category": self.category,
            "input_data": self.input_data,
            "expected_output": self.expected_output,
            "difficulty_level": self.difficulty_level,
            "description": self.description
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "EvaluationCase":
        """Create from dictionary."""
        return cls(
            case_id=data["case_id"],
            category=data["category"],
            input_data=data["input_data"],
            expected_output=data["expected_output"],
            difficulty_level=data["difficulty_level"],
            description=data["description"]
        )


class DatasetLoader:
    """Loads and manages evaluation datasets from JSON files."""
    
    def __init__(self, dataset_dir: str = "data/evaluation"):
        self.dataset_dir = Path(dataset_dir)
        self._cache: Dict[str, List[EvaluationCase]] = {}
    
    def load_category(self, category: str) -> List[EvaluationCase]:
        """Load all evaluation cases for a given category.
        
        Parameters
        ----------
        category : str
            Category name (matches filename without .json extension)
        
        Returns
        -------
        List[EvaluationCase]
            List of evaluation cases
        """
        if category in self._cache:
            return self._cache[category]
        
        file_path = self.dataset_dir / f"{category}.json"
        cases = []
        
        if file_path.exists():
            with open(file_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            for case_data in data:
                case = EvaluationCase.from_dict(case_data)
                cases.append(case)
        else:
            # Generate synthetic cases if file doesn't exist
            cases = self._generate_synthetic_cases(category)
        
        self._cache[category] = cases
        return cases
    
    def load_all(self) -> Dict[str, List[EvaluationCase]]:
        """Load all evaluation categories.
        
        Returns
        -------
        Dict[str, List[EvaluationCase]]
            Dictionary mapping category names to lists of cases
        """
        categories = {}
        if self.dataset_dir.exists():
            for json_file in self.dataset_dir.glob("*.json"):
                category = json_file.stem
                cases = self.load_category(category)
                categories[category] = cases
        return categories
    
    def _generate_synthetic_cases(self, category: str) -> List[EvaluationCase]:
        """Generate synthetic evaluation cases for a category."""
        # This is a placeholder - in production, these would be
        # manually specified synthetic cases
        cases = []
        case_id_base = f"{category}_001"
        
        # Generate a few sample cases per category
        for i in range(3):
            case_id = f"{case_id_base}_{i+1:03d}"
            cases.append(EvaluationCase(
                case_id=case_id,
                category=category,
                input_data={"sample": f"input_{i+1}"},
                expected_output={"result": f"expected_{i+1}"},
                difficulty_level="medium",
                description=f"Synthetic case {i+1} for {category}"
            ))
        
        return cases
    
    def get_case(self, category: str, case_id: str) -> Optional[EvaluationCase]:
        """Get a specific evaluation case by category and ID.
        
        Parameters
        ----------
        category : str
            Category name
        case_id : str
            Case ID
        
        Returns
        -------
        Optional[EvaluationCase]
            The evaluation case, or None if not found
        """
        cases = self.load_category(category)
        for case in cases:
            if case.case_id == case_id:
                return case
        return None
    
    def get_random_cases(self, category: str, n: int = 10, 
                         difficulty: Optional[str] = None) -> List[EvaluationCase]:
        """Get random cases from a category.
        
        Parameters
        ----------
        category : str
            Category name
        n : int
            Number of cases to return
        difficulty : Optional[str]
            Filter by difficulty level
        
        Returns
        -------
        List[EvaluationCase]
            List of evaluation cases
        """
        import random
        cases = self.load_category(category)
        filtered = [c for c in cases if c.difficulty_level == difficulty] if difficulty else cases
        return random.sample(filtered, min(n, len(filtered)))


class DatasetVersion:
    """Manages dataset versioning."""
    
    def __init__(self, version: str = "1.0.0", description: str = ""):
        self.version = version
        self.description = description
        self.created_at = None  # Will be set when dataset is created
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary."""
        return {
            "version": self.version,
            "description": self.description,
            "created_at": self.created_at
        }


# Pre-defined synthetic evaluation cases for each category
# These follow the specification from Phase 6

SALES_CASES = [
    EvaluationCase(
        case_id="SALES_001",
        category="Sales",
        input_data={
            "name": "John Doe",
            "email": "john@example.com",
            "company": "TechCorp",
            "message": "We need an e-commerce website with payments, inventory management and order tracking. Budget INR 60,000, six weeks.",
            "source": "website"
        },
        expected_output={
            "category": "Sales",
            "priority": "High",
            "budget": 60000.0,
            "currency": "INR",
            "timeline": "Within six weeks",
            "intent": "High",
            "missing_information": []
        },
        difficulty_level="easy",
        description="Clear sales inquiry with budget and timeline"
    ),
    EvaluationCase(
        case_id="SALES_002",
        category="Sales",
        input_data={
            "name": "Jane Smith",
            "email": "jane@startup.io",
            "company": "StartupXYZ",
            "message": "We are looking to digitize our processes and need a CRM solution. Curious about features and pricing.",
            "source": "website"
        },
        expected_output={
            "category": "Sales",
            "priority": "Medium",
            "budget": None,
            "currency": None,
            "timeline": None,
            "intent": "Low",
            "missing_information": ["budget", "timeline"]
        },
        difficulty_level="medium",
        description="Ambiguous inquiry without clear budget or timeline"
    ),
    EvaluationCase(
        case_id="SALES_003",
        category="Sales",
        input_data={
            "name": "Bob Johnson",
            "email": "bob@manufacturing.net",
            "company": "Precision Manufacturing",
            "message": "We need urgent help with our supply chain inventory. Budget is tight but we need a solution ASAP.",
            "source": "contact form"
        },
        expected_output={
            "category": "Sales",
            "priority": "High",
            "budget": None,
            "currency": None,
            "timeline": "ASAP",
            "intent": "High",
            "missing_information": ["budget_amount", "specific_features"]
        },
        difficulty_level="medium",
        description="Urgent inquiry with budget but no specific amount"
    ),
]

TECHNICAL_SUPPORT_CASES = [
    EvaluationCase(
        case_id="TECH_001",
        category="Technical Support",
        input_data={
            "name": "Alice Wang",
            "email": "alice@techco.com",
            "company": "TechCo",
            "message": "Our payment gateway is failing to process transactions. We get error code 102 every time we try to checkout.",
            "source": "support portal"
        },
        expected_output={
            "category": "Technical Support",
            "priority": "High",
            "budget": None,
            "currency": None,
            "timeline": "Within 48 hours",
            "intent": "High",
            "missing_information": ["specific error details", "system info"]
        },
        difficulty_level="easy",
        description="Clear technical support issue with error code"
    ),
    EvaluationCase(
        case_id="TECH_002",
        category="Technical Support",
        input_data={
            "name": "Charlie Brown",
            "email": "charlie@biz.com",
            "company": "BizCorp",
            "message": "I think the system might be slow. Not sure if it's the database or the application layer. No urgency.",
            "source": "support portal"
        },
        expected_output={
            "category": "Technical Support",
            "priority": "Low",
            "budget": None,
            "currency": None,
            "timeline": None,
            "intent": "Low",
            "missing_information": ["specific performance metrics", "error logs"]
        },
        difficulty_level="hard",
        description="Vague technical inquiry with no clear symptoms"
    ),
]

BILLING_CASES = [
    EvaluationCase(
        case_id="BILL_001",
        category="Billing",
        input_data={
            "name": "Diana Prince",
            "email": "diana@billing.com",
            "company": "BillingCorp",
            "message": "I need to understand my invoice from March. The total was INR 25,000 but I need a breakdown of line items.",
            "source": "email"
        },
        expected_output={
            "category": "Billing",
            "priority": "Medium",
            "budget": 25000.0,
            "currency": "INR",
            "timeline": "Within 24 hours",
            "intent": "Medium",
            "missing_information": ["specific line items needed"]
        },
        difficulty_level="easy",
        description="Clear billing inquiry with budget and request"
    ),
]

PARTNERSHIP_CASES = [
    EvaluationCase(
        case_id="PART_001",
        category="Partnership",
        input_data={
            "name": "Eve Adams",
            "email": "eve@partner.com",
            "company": "PartnerCo",
            "message": "We are interested in exploring a technology partnership. Our company complements your services and we want to discuss integration possibilities.",
            "source": "contact form"
        },
        expected_output={
            "category": "Partnership",
            "priority": "Medium",
            "budget": None,
            "currency": None,
            "timeline": "Within two weeks",
            "intent": "Medium",
            "missing_information": ["specific integration details", "points of contact"]
        },
        difficulty_level="medium",
        description="Partnership inquiry with clear intent but vague details"
    ),
]

GENERAL_CASES = [
    EvaluationCase(
        case_id="GEN_001",
        category="General",
        input_data={
            "name": "Frank Miller",
            "email": "frank@explore.com",
            "company": "ExploreInc",
            "message": "I am just browsing and would like to know more about your services. No immediate need but interested in learning.",
            "source": "website"
        },
        expected_output={
            "category": "General",
            "priority": "Low",
            "budget": None,
            "currency": None,
            "timeline": None,
            "intent": "Low",
            "missing_information": []
        },
        difficulty_level="easy",
        description="Browsing inquiry with no immediate need"
    ),
]


def init_evaluation_datasets(dataset_dir: str = "data/evaluation") -> Dict[str, List[EvaluationCase]]:
    """Initialize evaluation datasets with synthetic cases.
    
    Parameters
    ----------
    dataset_dir : str
        Directory to save evaluation datasets
    
    Returns
    -------
    Dict[str, List[EvaluationCase]]
        Dictionary mapping category names to lists of cases
    """
    from . import SALES_CASES, TECHNICAL_SUPPORT_CASES, BILLING_CASES, PARTNERSHIP_CASES, GENERAL_CASES
    
    dataset_dir_path = Path(dataset_dir)
    dataset_dir_path.mkdir(parents=True, exist_ok=True)
    
    # Write categories to JSON files
    all_categories = {
        "Sales": SALES_CASES,
        "Technical Support": TECHNICAL_SUPPORT_CASES,
        "Billing": BILLING_CASES,
        "Partnership": PARTNERSHIP_CASES,
        "General": GENERAL_CASES
    }
    
    loaded_categories = {}
    for category, cases in all_categories.items():
        file_path = dataset_dir_path / f"{category}.json"
        with open(file_path, "w", encoding="utf-8") as f:
            cases_dict = [case.to_dict() for case in cases]
            json.dump(cases_dict, f, indent=2)
        loaded_categories[category] = cases
    
    return loaded_categories


# Example usage
if __name__ == "__main__":
    # Initialize datasets
    dataset = init_evaluation_datasets()
    
    # Print summary
    print("Evaluation Datasets Initialized:")
    for category, cases in dataset.items():
        print(f"  {category}: {len(cases)} cases")
    
    # Print first case example
    if "Sales" in dataset and dataset["Sales"]:
        case = dataset["Sales"][0]
        print(f"\nFirst Sales case: {case.case_id}")
        print(f"  Input: {case.input_data}")
        print(f"  Expected: {case.expected_output}")
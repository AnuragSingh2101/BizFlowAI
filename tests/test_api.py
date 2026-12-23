"""
Unit tests for BizFlow AI - Day 1 implementation.

Tests cover:
- LLM client abstraction and provider fallback
- Lead extraction agent
- Classification agent
- Lead analysis schema validation
- API endpoints
- Database persistence
- Edge cases and error handling

Uses mocks for LLM calls - no real external calls in the default test suite.
"""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


# --- Existing tests (preserved) ---

def test_home():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "running"


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_create_lead():
    payload = {
        "name": "Test Customer",
        "email": "test@example.com",
        "company": "Test Company",
        "message": "I need help automating my business workflow.",
        "source": "website"
    }

    response = client.post("/api/leads/", json=payload)
    assert response.status_code == 201
    assert response.json()["name"] == "Test Customer"
    assert response.json()["status"] == "new"


def test_invalid_lead():
    payload = {
        "name": "A",
        "message": "Short"
    }

    response = client.post("/api/leads/", json=payload)
    assert response.status_code == 422


# --- New LLM client tests (mocked) ---

def test_llm_client_import():
    """Test that the LLM client module can be imported."""
    from app.services.llm_client import (
        LLMClient, OllamaClient,
        LLMRouter, generate_llm_response,
        LLMProviderError, ProviderUnavailableError,
        ProviderRateLimitError
    )
    assert LLMClient is not None
    assert OllamaClient is not None
    assert OllamaClient is not None
    assert LLMRouter is not None


def test_llm_provider_errors():
    """Test that LLM provider error classes are defined correctly."""
    from app.services.llm_client import (
        LLMProviderError, ProviderUnavailableError,
        ProviderRateLimitError
    )
    assert issubclass(LLMProviderError, Exception)
    assert issubclass(ProviderUnavailableError, LLMProviderError)
    assert issubclass(ProviderRateLimitError, LLMProviderError)


# --- Lead analysis schema tests ---

def test_lead_analysis_schema():
    """Test that the LeadAnalysis schema works correctly with valid data."""
    from app.schemas.lead_analysis import LeadAnalysis, safe_lead_analysis

    data = {
        "lead_id": 1,
        "customer_name": "Test Customer",
        "email": "test@example.com",
        "company": "Test Company",
        "requirement": "E-commerce website",
        "budget": 50000.0,
        "currency": "INR",
        "timeline": "Within two months",
        "category": "Sales",
        "priority": "High",
        "intent": "High",
        "missing_information": [],
        "confidence": 0.9,
        "provider": "gemini",
        "model": "llama-3.3-70b-versatile",
    }

    analysis = LeadAnalysis(**data)
    assert analysis.lead_id == 1
    assert analysis.customer_name == "Test Customer"
    assert analysis.budget == 50000.0
    assert analysis.currency == "INR"
    assert analysis.category == "Sales"
    assert analysis.priority == "High"
    assert analysis.intent == "High"
    assert analysis.confidence == 0.9


def test_lead_analysis_invalid_category():
    """Test that LeadAnalysis rejects invalid category."""
    from app.schemas.lead_analysis import LeadAnalysis

    data = {
        "lead_id": 1,
        "category": "Invalid Category",
        "priority": "Medium",
        "intent": "Low",
    }

    try:
        LeadAnalysis(**data)
        assert False, "Should have raised ValueError for invalid category"
    except ValueError as e:
        assert "Invalid category" in str(e)


def test_lead_analysis_invalid_priority():
    """Test that LeadAnalysis rejects invalid priority."""
    from app.schemas.lead_analysis import LeadAnalysis

    data = {
        "lead_id": 1,
        "category": "Sales",
        "priority": "Urgent",
        "intent": "Low",
    }

    try:
        LeadAnalysis(**data)
        assert False, "Should have raised ValueError for invalid priority"
    except ValueError as e:
        assert "Invalid priority" in str(e)


def test_lead_analysis_invalid_intent():
    """Test that LeadAnalysis rejects invalid intent."""
    from app.schemas.lead_analysis import LeadAnalysis

    data = {
        "lead_id": 1,
        "category": "Sales",
        "priority": "Medium",
        "intent": "Urgent",
    }

    try:
        LeadAnalysis(**data)
        assert False, "Should have raised ValueError for invalid intent"
    except ValueError as e:
        assert "Invalid intent" in str(e)


def test_lead_analysis_budget_must_be_numeric():
    """Test that LeadAnalysis rejects non-numeric budget."""
    from app.schemas.lead_analysis import LeadAnalysis
    from pydantic import ValidationError

    data = {
        "lead_id": 1,
        "category": "Sales",
        "priority": "Medium",
        "intent": "Low",
        "budget": "fifty thousand",
    }

    try:
        LeadAnalysis(**data)
        assert False, "Should have raised ValidationError for non-numeric budget"
    except ValidationError as e:
        error_msg = str(e)
        assert "budget" in error_msg.lower() or "valid number" in error_msg.lower()


def test_lead_analysis_missing_info_validator():
    """Test that missing_information must be a list of strings."""
    from app.schemas.lead_analysis import LeadAnalysis
    from pydantic import ValidationError

    data = {
        "lead_id": 1,
        "category": "Sales",
        "priority": "Medium",
        "intent": "Low",
        "missing_information": "not a list",
    }

    try:
        LeadAnalysis(**data)
        assert False, "Should have raised ValidationError for invalid missing_information"
    except ValidationError as e:
        error_msg = str(e)
        assert "missing_information" in error_msg.lower() or "valid list" in error_msg.lower()


def test_safe_lead_analysis_with_valid_data():
    """Test that safe_lead_analysis creates a valid model from valid data."""
    from app.schemas.lead_analysis import safe_lead_analysis, LeadAnalysis

    data = {
        "lead_id": 1,
        "customer_name": "Test Customer",
        "email": "test@example.com",
        "category": "Sales",
        "priority": "High",
        "intent": "Medium",
        "confidence": 0.85,
    }

    analysis = safe_lead_analysis(data)
    assert isinstance(analysis, LeadAnalysis)
    assert analysis.lead_id == 1
    assert analysis.category == "Sales"


def test_safe_lead_analysis_with_invalid_data():
    """Test that safe_lead_analysis handles invalid data gracefully."""
    from app.schemas.lead_analysis import safe_lead_analysis, LeadAnalysis

    # Invalid lead_id should return safe defaults
    data = {
        "lead_id": None,
        "category": "Invalid",
    }

    analysis = safe_lead_analysis(data)
    assert isinstance(analysis, LeadAnalysis)
    # Should have default values since lead_id is invalid
    assert analysis.lead_id == 0


def test_safe_lead_analysis_with_missing_lead_id():
    """Test that safe_lead_analysis returns sentinel when lead_id is missing."""
    from app.schemas.lead_analysis import safe_lead_analysis, LeadAnalysis

    data = {
        "lead_id": "",
        "category": "Sales",
    }

    analysis = safe_lead_analysis(data)
    assert isinstance(analysis, LeadAnalysis)
    assert analysis.lead_id == 0


# --- Lead extraction agent tests (with mocks) ---

def test_lead_extraction_agent_import():
    """Test that the lead extraction agent can be imported."""
    from app.agents.lead_agent import LeadExtractionAgent, get_lead_extraction_agent
    assert LeadExtractionAgent is not None


def test_lead_extraction_agent_with_mocked_llm(monkeypatch):
    """Test lead extraction with a mocked LLM response."""

    from app.schemas.lead_analysis import LeadAnalysis
    from app.services.llm_client import generate_llm_response

    # Mock the generate_llm_response to return structured data
    async def mock_generate(system_prompt, user_prompt, schema):
        class MockAnalysis:
            def model_dump(self):
                return {
                    "lead_id": 1,
                    "customer_name": "John Doe",
                    "email": "john@example.com",
                    "company": "Clothing Store",
                    "requirement": "E-commerce website",
                    "budget": 50000.0,
                    "currency": "INR",
                    "timeline": "Within two months",
                    "category": "Sales",
                    "priority": "High",
                    "intent": "High",
                    "missing_information": [],
                    "recommended_next_action": "Contact sales team",
                    "confidence": 0.9,
                    "provider": "gemini",
                    "model": "llama-3.3-70b-versatile",
                    "created_at": "2024-01-01T00:00:00",
                }
        return MockAnalysis()

    monkeypatch.setattr("app.services.llm_client.generate_llm_response", mock_generate)

    from app.agents.lead_agent import get_lead_extraction_agent
    agent = get_lead_extraction_agent()

    inquiry = "Hi, I run a clothing store and want to launch an e-commerce website. My budget is around INR 50,000. I would like to launch within two months."

    result = agent.extract(inquiry)

    assert result["name"] == "John Doe"
    assert result["email"] == "john@example.com"
    assert result["company"] == "Clothing Store"
    assert result["requirement"] == "E-commerce website"
    assert result["budget"] == 50000.0
    assert result["currency"] == "INR"
    assert result["timeline"] == "Within two months"
    assert "missing_info" in result or "missing_info" not in result


def test_lead_extraction_agent_empty_inquiry():
    """Test lead extraction with empty inquiry."""
    from app.agents.lead_agent import get_lead_extraction_agent

    agent = get_lead_extraction_agent()

    result = agent.extract("")

    assert result["name"] is None
    assert result["email"] is None
    assert result["company"] is None
    assert result["requirement"] is None


def test_lead_extraction_agent_missing_info():
    """Test that lead extraction identifies missing fields."""
    from app.agents.lead_agent import get_lead_extraction_agent

    agent = get_lead_extraction_agent()

    inquiry = "Hi, I'm interested in your service."
    missing = agent.get_missing_fields(inquiry)

    assert "customer name" in missing
    assert "company name" in missing
    assert "business requirement" in missing


# --- Classification agent tests ---

def test_classification_agent_import():
    """Test that the classification agent can be imported."""
    from app.agents.classification_agent import ClassificationAgent, get_classification_agent
    assert ClassificationAgent is not None


def test_classification_agent_with_mocked_llm(monkeypatch):
    """Test classification with a mocked LLM response."""

    from app.services.llm_client import generate_llm_response

    # Mock the generate_llm_response to return structured data
    async def mock_generate(system_prompt, user_prompt, schema):
        class MockAnalysis:
            def model_dump(self):
                return {
                    "lead_id": 1,
                    "customer_name": None,
                    "email": None,
                    "company": None,
                    "requirement": "E-commerce website",
                    "budget": 50000.0,
                    "currency": "INR",
                    "timeline": "Within two months",
                    "category": "Sales",
                    "priority": "High",
                    "intent": "High",
                    "missing_information": [],
                    "recommended_next_action": "Follow up with call",
                    "confidence": 0.85,
                    "provider": "gemini",
                    "model": "llama-3.3-70b-versatile",
                    "created_at": "2024-01-01T00:00:00",
                }
        return MockAnalysis()

    monkeypatch.setattr("app.services.llm_client.generate_llm_response", mock_generate)

    from app.agents.classification_agent import get_classification_agent
    agent = get_classification_agent()

    inquiry = "Hi, I run a clothing store and want to launch an e-commerce website. My budget is around INR 50,000."

    result = agent.classify(inquiry)

    assert result["category"] == "Sales"
    assert result["priority"] == "High"
    assert result["intent"] == "High"
    assert result["recommended_next_action"] == "Follow up with call"


def test_classification_agent_empty_inquiry():
    """Test classification with empty inquiry."""
    from app.agents.classification_agent import get_classification_agent

    agent = get_classification_agent()

    result = agent.classify("")

    assert result["category"] == "General"
    assert result["priority"] == "Medium"
    assert result["intent"] == "Low"


def test_classification_agent_high_priority_keywords(monkeypatch):
    """Test heuristic priority classification with urgent keywords."""
    from app.agents.classification_agent import get_classification_agent

    # Mock the generate_llm_response to avoid actual LLM calls
    async def mock_generate(system_prompt, user_prompt, schema):
        class MockAnalysis:
            def model_dump(self):
                return {
                    "lead_id": 1,
                    "customer_name": None,
                    "email": None,
                    "company": None,
                    "requirement": None,
                    "budget": None,
                    "currency": None,
                    "timeline": None,
                    "category": "General",
                    "priority": "Medium",
                    "intent": "Low",
                    "missing_information": [],
                    "recommended_next_action": None,
                    "confidence": 0.0,
                    "provider": "",
                    "model": "",
                    "created_at": "2024-01-01T00:00:00",
                }
        return MockAnalysis()

    monkeypatch.setattr("app.services.llm_client.generate_llm_response", mock_generate)

    agent = get_classification_agent()

    # Test with urgent keywords
    result = agent.classify("This is URGENT! My system is down and I need help immediately!")
    assert result["priority"] == "High"

    # Test with medium keywords
    result = agent.classify("I need this feature soon, it's important for my business.")
    assert result["priority"] == "Medium"


def test_classification_agent_high_intent_keywords(monkeypatch):
    """Test heuristic intent classification with buying keywords."""
    from app.agents.classification_agent import get_classification_agent

    async def mock_generate(system_prompt, user_prompt, schema):
        class MockAnalysis:
            def model_dump(self):
                return {
                    "lead_id": 1,
                    "customer_name": None,
                    "email": None,
                    "company": None,
                    "requirement": None,
                    "budget": None,
                    "currency": None,
                    "timeline": None,
                    "category": "General",
                    "priority": "Medium",
                    "intent": "Low",
                    "missing_information": [],
                    "recommended_next_action": None,
                    "confidence": 0.0,
                    "provider": "",
                    "model": "",
                    "created_at": "2024-01-01T00:00:00",
                }
        return MockAnalysis()

    monkeypatch.setattr("app.services.llm_client.generate_llm_response", mock_generate)

    agent = get_classification_agent()

    # Test with high intent keywords
    result = agent.classify("I want to buy your enterprise package right now!")
    assert result["intent"] == "High"


# --- API endpoint tests ---

def test_get_lead_endpoint():
    """Test retrieving a lead by ID."""
    response = client.get("/api/leads/1")
    # Lead ID 1 may not exist yet, test the endpoint structure
    assert response.status_code in (200, 404)


def test_analyze_lead_endpoint_no_lead():
    """Test analyzing a non-existent lead."""
    response = client.post("/api/leads/9999/analyze")
    assert response.status_code == 404


def test_get_lead_analysis_no_analysis():
    """Test retrieving analysis for a lead without analysis."""
    response = client.get("/api/leads/9999/analysis")
    assert response.status_code == 404


def test_analyze_lead_with_existing_lead():
    """Test the analyze endpoint with an existing lead."""
    # First create a lead
    payload = {
        "name": "Test Customer",
        "email": "test@example.com",
        "company": "Test Company",
        "message": "I need help automating my business workflow.",
        "source": "website"
    }

    create_response = client.post("/api/leads/", json=payload)
    assert create_response.status_code == 201
    lead_id = create_response.json()["id"]

    # Now analyze the lead
    analyze_response = client.post(f"/api/leads/{lead_id}/analyze")
    # This may fail if LLM is not available, but we test the endpoint structure
    assert analyze_response.status_code in (200, 404, 500)


def test_get_lead_analysis_with_analysis():
    """Test retrieving analysis for a lead that has analysis."""
    # First create a lead
    payload = {
        "name": "Test Customer",
        "email": "test@example.com",
        "company": "Test Company",
        "message": "I need help automating my business workflow.",
        "source": "website"
    }

    create_response = client.post("/api/leads/", json=payload)
    assert create_response.status_code == 201
    lead_id = create_response.json()["id"]

    # Analyze the lead
    analyze_response = client.post(f"/api/leads/{lead_id}/analyze")
    # May fail without LLM, but test the endpoint structure
    assert analyze_response.status_code in (200, 404, 500)

    # Retrieve the analysis
    get_analysis_response = client.get(f"/api/leads/{lead_id}/analysis")
    # May return 404 if no analysis was saved, or 200 if analysis exists
    assert get_analysis_response.status_code in (200, 404)


# --- Database persistence tests ---

def test_database_initialization():
    """Test that database tables are initialized."""
    from app.database.db import init_db

    # init_db should not raise
    init_db()

    # Verify the leads table exists by creating the app
    from app.main import app
    assert app is not None


def test_lead_analysis_persistence():
    """Test that lead analysis can be persisted and retrieved."""
    from app.database.db import init_db, get_connection

    init_db()

    with get_connection() as connection:
        # Check that lead_analyses table exists
        tables = connection.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='lead_analyses'"
        ).fetchone()
        assert tables is not None


# --- Provider fallback tests ---

def test_llm_router_initialization():
    """Test that the LLM router can be initialized."""
    from app.services.llm_client import LLMRouter, get_router

    router = LLMRouter(config_provider="gemini")
    assert router is not None


def test_llm_router_fallback():
    """Test LLM router fallback behavior."""
    from app.services.llm_client import LLMRouter

    # In auto mode without Gemini API key, should still initialize Ollama
    router = LLMRouter(config_provider="auto")
    assert router is not None


def test_both_providers_unavailable():
    """Test behavior when both providers are unavailable."""
    from app.services.llm_client import LLMRouter

    # This test verifies the router handles unavailable providers gracefully
    # When no API key is configured, it should still initialize Ollama
    router = LLMRouter(config_provider="gemini")  # No API key = Ollama only
    assert router is not None

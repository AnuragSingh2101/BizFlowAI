# BizFlow AI - AI-Powered Business Automation Platform

## Overview

BizFlow AI is a FastAPI-based backend platform for managing business leads and automating workflows using AI. It provides lead capture, AI-powered extraction and classification, and persistent storage using SQLite.

## Features

### Day 1 Implementation

#### Lead Management
- **POST /api/leads/** - Submit a new lead inquiry
- **GET /api/leads/** - Retrieve all leads
- **GET /api/leads/{lead_id}** - Retrieve a specific lead by ID
- **POST /api/leads/{lead_id}/analyze** - Analyze a lead using AI (extraction + classification)
- **GET /api/leads/{lead_id}/analysis** - Retrieve the latest analysis for a lead

#### LLM Provider Abstraction
- **Groq API** - Primary cloud-based LLM provider
- **Ollama** - Local LLM fallback provider
- **Automatic fallback** - Groq to Ollama when Groq is unavailable
- **Configurable timeout** - 30-second default timeout
- **Graceful error handling** - Network errors, rate limits, invalid JSON

#### Lead Analysis
- Extract customer name, email, company, requirement, budget, currency, timeline
- Classify leads into: Sales, Technical Support, Billing, Partnership, General
- Determine priority: Low/Medium/High and intent: Low/Medium/High
- Validate responses using Pydantic schemas
- Safe fallback - invalid AI responses don't get saved as successful analyses

#### Database
- SQLite database with `leads` and `lead_analyses` tables
- Foreign key relationship between analyses and leads
- Index on lead_id for fast lookups

#### Validation
- Pydantic models for lead creation and analysis
- Category validation: Sales, Technical Support, Billing, Partnership, General
- Priority validation: Low, Medium, High
- Intent validation: Low, Medium, High
- Budget must be numeric or null
- Confidence must be between 0 and 1
- Missing information must be a list of strings

### Configuration

#### Environment Variables

Create a `.env` file in the project root:

```
APP_NAME=BizFlow AI
APP_ENV=development
DEBUG=True
LLM_PROVIDER=groq
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:3b
DATABASE_PATH=data/bizflow.db
```

#### Groq Configuration

1. Get a Groq API key from [console.groq.com](https://console.groq.com)
2. Set `GROQ_API_KEY` in your `.env` file
3. Set `GROQ_MODEL` to an available model (default: `llama-3.3-70b-versatile`)

#### Ollama Configuration

1. Install [Ollama](https://ollama.ai)
2. Pull a model: `ollama pull qwen2.5:3b`
3. Set `OLLAMA_BASE_URL` (default: `http://localhost:11434`)
4. Set `OLLAMA_MODEL` (default: `qwen2.5:3b`)

#### Provider Fallback Behavior

1. If Groq API key is configured and Groq is available → use Groq
2. If Groq fails (rate limit, model unavailable, auth error) → fall back to Ollama
3. If Groq is not configured → use Ollama only
4. If both fail → raise clear error message

## Project Structure

```
BizFlow AI/
├── app/
│   ├── __init__.py
│   ├── main.py          # FastAPI app entry point
│   ├── core/
│   │   ├── __init__.py
│   │   └── config.py    # Configuration loading from .env
│   ├── database/
│   │   ├── __init__.py
│   │   └── db.py        # SQLite database operations
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── lead.py      # Lead Pydantic models (LeadCreate, LeadResponse)
│   │   └── lead_analysis.py  # Lead analysis Pydantic models
│   ├── services/
│   │   ├── __init__.py
│   │   └── llm_client.py  # LLM provider abstraction (Groq + Ollama)
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── lead_agent.py    # AI lead extraction agent
│   │   ├── classification_agent.py  # AI lead classification agent
│   │   └── prompts/         # Prompt templates
│   │       └── extract_lead.txt
│   ├── evaluation/
│   │   └── __init__.py
│   ├── integrations/
│   │   └── __init__.py
│   ├── rag/
│   │   └── __init__.py
│   └── workflows/
│       └── __init__.py
├── tests/
│   └── test_api.py      # Unit tests
├── .env.example         # Example environment variables
├── .env                # Actual environment variables (not committed)
├── .gitignore          # Git ignore rules
├── requirements.txt    # Python dependencies
├── pytest.ini          # Pytest configuration
└── data/
    └── bizflow.db      # SQLite database
```

## API Endpoints

### Existing Endpoints (preserved from Day 0)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Welcome message |
| `GET` | `/health` | Health check |
| `POST` | `/api/leads/` | Submit a new lead |
| `GET` | `/api/leads/` | List all leads |
| `GET` | `/api/leads/{lead_id}` | Get a specific lead |

### New Endpoints (Day 1)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/leads/{lead_id}/analyze` | Analyze a lead using AI |
| `GET` | `/api/leads/{lead_id}/analysis` | Get analysis for a lead |

### Request/Response Examples

#### Submit Lead

```json
POST /api/leads/
{
  "name": "Test Customer",
  "email": "test@example.com",
  "company": "Test Company",
  "message": "I need help automating my business workflow.",
  "source": "website"
}
```

Response (201):
```json
{
  "id": 1,
  "name": "Test Customer",
  "email": "test@example.com",
  "company": "Test Company",
  "message": "I need help automating my business workflow.",
  "source": "website",
  "status": "new",
  "priority": "pending",
  "created_at": "2024-01-01T00:00:00"
}
```

#### Analyze Lead

```json
POST /api/leads/1/analyze
```

Response (201):
```json
{
  "id": 1,
  "lead_id": 1,
  "extracted_data": "{}",
  "category": "Sales",
  "priority": "High",
  "intent": "High",
  "recommended_next_action": "Contact sales team",
  "confidence": 0.9,
  "provider": "groq",
  "model": "llama-3.3-70b-versatile",
  "created_at": "2024-01-01T00:00:00"
}
```

#### Get Analysis

```json
GET /api/leads/1/analysis
```

Response (200):
```json
{
  "id": 1,
  "lead_id": 1,
  "extracted_data": "{}",
  "category": "Sales",
  "priority": "High",
  "intent": "High",
  "recommended_next_action": "Contact sales team",
  "confidence": 0.9,
  "provider": "groq",
  "model": "llama-3.3-70b-versatile",
  "created_at": "2024-01-01T00:00:00"
}
```

Response (404):
```json
{
  "detail": "No analysis found for lead with id 1"
}
```

## Running the Project

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd BizFlow AI

# Create and activate virtual environment
python -m venv .venv
.\.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### Running the Backend

```bash
# Start the development server
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The server will be available at:
- `http://127.0.0.1:8000/` - Welcome page
- `http://127.0.0.1:8000/health` - Health check
- `http://127.0.0.1:8000/docs` - Swagger documentation

### Running Tests

```bash
# Run the test suite
python -m pytest -v

# Run tests with coverage
python -m pytest --cov=app
```

### Optional LLM Integration Tests

To test actual Groq or Ollama connections, set the `RUN_LLM_TESTS` environment variable:

```bash
RUN_LLM_TESTS=1 python -m pytest -v -k "llm or groq or ollama"
```

Note: Default test suite uses mocks - no real external LLM calls are made.

## Dependencies

```
fastapi
uvicorn[standard]
python-dotenv
groq
httpx
pydantic
pytest
pytest-cov
```

## License

This project is licensed under the MIT License.
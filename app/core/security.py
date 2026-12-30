"""
app/core/security.py
Security utilities and configuration.

Provides password hashing, token generation, and security constants
used throughout the application. Uses Argon2 for password hashing
through the maintained passlib library.
"""

import os
import secrets
from typing import Optional

# Argon2 parameters
ARGON2_MEMORY = 65536  # 64MB
ARGON2_TIME = 3  # 3 seconds
ARGON2_THREADS = 4

# JWT settings
ACCESS_TOKEN_EXPIRE_MINUTES = 15
REFRESH_TOKEN_EXPIRE_DAYS = 7
ALGORITHM = "HS256"

# Cookie settings
ACCESS_COOKIE_NAME = "access_token"
REFRESH_COOKIE_NAME = "refresh_token"
CSRF_COOKIE_NAME = "csrf_token"

# Default to development; production must override via environment
ACCESS_COOKIE_SECURE = False  # Set True in production via env
ACCESS_COOKIE_SAME_SITE = "lax"  # "strict" for production
ACCESS_COOKIE_PATH = "/"
CSRF_COOKIE_SAME_SITE = "lax"

# Rate limiting defaults
LOGIN_ATTEMPT_LIMIT = 5
LOGIN_ATTEMPT_WINDOW_MINUTES = 15
GEMINI_REQUESTS_PER_MINUTE = 20

# CORS defaults
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

# Webhook security
WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS = 300
WEBHOOK_MAX_PAYLOAD_BYTES = 1048576  # 1MB


def get_secret_key() -> str:
    """Get the secret key for JWT signing from environment or generate one.
    
    Priority:
    1. Environment variable 'AUTH_SECRET'
    2. Generated secure random key (for development only)
    """
    key = os.getenv("AUTH_SECRET")
    if key:
        return key
    
    # Generate a new key - this is for development only
    # Production MUST set AUTH_SECRET in environment
    key = secrets.token_urlsafe(32)
    return key


def get_production_secret_key() -> str:
    """Get the secret key, raising if in production and not set.
    
    Should be called on startup to ensure production has proper secrets.
    """
    key = os.getenv("AUTH_SECRET")
    if not key:
        raise ValueError(
            "AUTH_SECRET environment variable must be set in production. "
            "Generate with: AUTH_SECRET=$(python -c \"import secrets; print(secrets.token_urlsafe(32))\")"
        )
    return key


# --------------------------------------------------------------------
# Password hashing with Argon2 via passlib
# --------------------------------------------------------------------
try:
    from passlib.context import CryptContext
    
    # Use Argon2 with configured parameters
    # passlib will use the argon2-crypt format
    pwd_context = CryptContext(
        schemes=["argon2"],
        default_cost=ARGON2_MEMORY,  #memory cost parameter
        time_cost=ARGON2_TIME,      #time cost parameter
        parallel=ARGON2_THREADS,    #parallelism parameter
    )
except ImportError:
    # Fallback if passlib not installed - will be installed in requirements
    pwd_context = None  # type: ignore


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    if pwd_context is None:
        # Fallback: simple comparison (not secure, for development only)
        return plain_password == hashed_password
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(plain_password: str) -> str:
    """Hash a password using Argon2."""
    if pwd_context is None:
        # Fallback: simple hash (not secure, for development only)
        return plain_password  # type: ignore
    return pwd_context.hash(plain_password)


def is_password_valid(password: str) -> bool:
    """Check if a password meets minimum security requirements.
    
    Requirements:
    - Minimum 8 characters
    - Contains uppercase letter
    - Contains lowercase letter  
    - Contains digit
    - Contains special character
    """
    if len(password) < 8:
        return False
    has_upper = any(c.isupper() for c in password)
    has_lower = any(c.islower() for c in password)
    has_digit = any(c.isdigit() for c in password)
    has_special = any(not c.isalnum() for c in password)
    return has_upper and has_lower and has_digit and has_special


# --------------------------------------------------------------------
# Token utilities
# --------------------------------------------------------------------
def create_access_token(
    data: dict,
    expires_delta: Optional[timedelta] = None,
) -> str:
    """Create a JWT access token."""
    import jwt
    
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(
        to_encode, get_secret_key(), algorithm=ALGORITHM
    )
    return encoded_jwt


def create_refresh_token(data: dict) -> str:
    """Create a JWT refresh token."""
    import jwt
    
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    encoded_jwt = jwt.encode(
        to_encode, get_secret_key(), algorithm=ALGORITHM
    )
    return encoded_jwt


def decode_token(token: str, expected_type: Optional[str] = None) -> dict:
    """Decode and validate a JWT token.
    
    Parameters
    ----------
    token : str
        The JWT token string
    expected_type : str, optional
        Expected token type ('access' or 'refresh')
    
    Returns
    -------
    dict
        Decoded token payload
    
    Raises
    ------
    jwt.InvalidTokenError
        If token is invalid, expired, or has wrong type
    """
    import jwt
    payload = jwt.decode(
        token, get_secret_key(), algorithms=[ALGORITHM]
    )
    
    if expected_type and payload.get("type") != expected_type:
        raise jwt.InvalidTokenError(
            f"Token type expected '{expected_type}', got '{payload.get('type')}'"
        )
    
    return payload


# --------------------------------------------------------------------
# Rate limiting helpers (in-memory for single-process deployment)
# --------------------------------------------------------------------
# Note: This in-memory limiter is suitable only for single-process deployment.
# For distributed enforcement, a Redis-based solution would be required.
# However, the project constraint avoids Redis/Kafka/Kubernetes.
# -----------------------------------------------------------------------------
login_attempts: Dict[str, List[float]] = {}
rate_limits: Dict[str, List[float]] = {}


def check_login_rate_limit(client_id: str) -> Tuple[bool, Optional[float]]:
    """Check if a login attempt is within rate limits.
    
    Parameters
    ----------
    client_id : str
        Identifier for the client (typically IP address or user ID)
    
    Returns
    -------
    Tuple[bool, Optional[float]]
        (allowed, seconds_until_reset)
        - allowed: True if within rate limit
        - seconds_until_reset: Minutes until the limit resets, or None if allowed
    """
    now = time.time()
    window_seconds = LOGIN_ATTEMPT_WINDOW_MINUTES * 60
    
    # Clean old attempts
    if client_id in login_attempts:
        login_attempts[client_id] = [
            t for t in login_attempts[client_id] if now - t < window_seconds
        ]
    
    attempts = len(login_attempts.get(client_id, []))
    
    if attempts >= LOGIN_ATTEMPT_LIMIT:
        # Calculate time until first attempt expires
        if login_attempts.get(client_id):
            seconds_until_reset = int(window_seconds - (now - login_attempts[client_id][0]))
        else:
            seconds_until_reset = None
        return False, seconds_until_reset
    
    return True, None


def record_login_attempt(client_id: str) -> None:
    """Record a login attempt for rate limiting purposes."""
    import time
    now = time.time()
    if client_id not in login_attempts:
        login_attempts[client_id] = []
    login_attempts[client_id].append(now)


def check_rate_limit(key: str, limit: int, window_minutes: int) -> Tuple[bool, Optional[int]]:
    """Check rate limit for any API endpoint.
    
    Parameters
    ----------
    key : str
        Rate limit identifier (typically organization_id or user_id)
    limit : int
        Maximum requests allowed
    window_minutes : int
        Time window in minutes
    
    Returns
    -------
    Tuple[bool, Optional[int]]
        (allowed, seconds_until_reset)
    """
    import time
    now = time.time()
    window_seconds = window_minutes * 60
    
    # Clean old entries
    if key in rate_limits:
        rate_limits[key] = [
            t for t in rate_limits[key] if now - t < window_seconds
        ]
    
    current_count = len(rate_limits.get(key, []))
    
    if current_count >= limit:
        seconds_until_reset = int(window_seconds - (now - rate_limits[key][0])) if rate_limits.get(key) else None
        return False, seconds_until_reset
    
    return True, None


def record_rate_limit(key: str) -> None:
    """Record a rate limit usage entry."""
    import time
    now = time.time()
    if key not in rate_limits:
        rate_limits[key] = []
    rate_limits[key].append(now)
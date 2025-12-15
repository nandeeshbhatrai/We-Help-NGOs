"""
Simple authentication utilities for admin access.
"""
import hashlib
import secrets
from datetime import datetime, timedelta

# Admin credentials (in production, store in environment variables or database)
ADMIN_USERNAME = 'admin'
ADMIN_PASSWORD = 'admin'

# Store active tokens (in production, use Redis or database)
ACTIVE_TOKENS = {}


def generate_token():
    """Generate a secure random token."""
    return secrets.token_urlsafe(32)


def validate_credentials(username, password):
    """Validate admin credentials."""
    return username == ADMIN_USERNAME and password == ADMIN_PASSWORD


def create_session(username):
    """Create a new session token for authenticated user."""
    token = generate_token()
    ACTIVE_TOKENS[token] = {
        'username': username,
        'created_at': datetime.now(),
        'expires_at': datetime.now() + timedelta(hours=24)  # 24 hour expiry
    }
    return token


def validate_token(token):
    """Validate if token is active and not expired."""
    if not token:
        return False
    
    session = ACTIVE_TOKENS.get(token)
    if not session:
        return False
    
    # Check if token expired
    if datetime.now() > session['expires_at']:
        del ACTIVE_TOKENS[token]
        return False
    
    return True


def revoke_token(token):
    """Revoke/delete a token."""
    if token in ACTIVE_TOKENS:
        del ACTIVE_TOKENS[token]
        return True
    return False


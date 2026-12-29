"""Pytest configuration and fixtures."""
import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture
def client():
    """Provides a FastAPI TestClient instance for testing API endpoints."""
    with TestClient(app) as test_client:
        yield test_client

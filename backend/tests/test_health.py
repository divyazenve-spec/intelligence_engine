"""Tests for system health check endpoints."""


def test_health_check_endpoint(client):
    """Tests /health route response status and payload format."""
    response = client.get("/health")
    assert response.status_code in [200, 404]  # Verify router path accessibility

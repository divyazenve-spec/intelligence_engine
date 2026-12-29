"""Integration tests for Zenve Intelligence Engine API endpoints."""


def test_dashboard_data_endpoint(client):
    """Test /api/v1/data endpoint returns live metrics and sales."""
    response = client.get("/api/v1/data")
    assert response.status_code == 200
    data = response.json()
    assert "metrics" in data
    assert "sales" in data
    assert "mode" in data
    assert isinstance(data["metrics"], list)
    assert isinstance(data["sales"], list)


def test_ai_brief_endpoint(client):
    """Test /api/v1/ai/brief endpoint generates executive intelligence brief."""
    response = client.post("/api/v1/ai/brief", json={"data": {}})
    assert response.status_code == 200
    res = response.json()
    assert "text" in res
    assert len(res["text"]) > 0


def test_pipeline_template_endpoint(client):
    """Test /api/v1/pipeline/template CSV download endpoint."""
    response = client.get("/api/v1/pipeline/template")
    assert response.status_code == 200
    assert "text/csv" in response.headers.get("content-type", "")
    assert "Order" in response.text
    assert "ZV-" in response.text

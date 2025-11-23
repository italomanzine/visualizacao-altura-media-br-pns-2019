from fastapi.testclient import TestClient
from app.main import app
import json
from pathlib import Path

client = TestClient(app)

# Mock data path to avoid dependency on real ETL during tests
def setup_module(module):
    # Ensure we have some dummy data for testing
    # In a real CI/CD, we would mock the get_data function entirely
    pass

def test_health_check():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "PNS 2019 Visualization Backend"}

def test_get_metadata():
    response = client.get("/api/meta")
    assert response.status_code == 200
    data = response.json()
    assert "regions" in data
    assert "ufs" in data
    assert "sexes" in data
    assert isinstance(data["regions"], list)

def test_get_heatmap_no_filter():
    response = client.get("/api/heatmap")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    if len(data) > 0:
        item = data[0]
        assert "uf_code" in item
        assert "average_height" in item

def test_get_heatmap_filter_region():
    # Assuming "Sul" exists in processed data
    response = client.get("/api/heatmap?region=Sul")
    assert response.status_code == 200
    data = response.json()
    for item in data:
        assert item["region"] == "Sul"

def test_get_heatmap_filter_sex():
    response = client.get("/api/heatmap?sex=Masculino")
    assert response.status_code == 200
    data = response.json()
    for item in data:
        assert item["sex"] == "Masculino"


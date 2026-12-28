from fastapi.testclient import TestClient
from main import app
import io
import json

client = TestClient(app)

def test_pii_scrubber():
    response = client.post("/api/sparring", json={
        "case_facts": "John Smith, MRN 12345678, at hospital@example.com",
        "neuronavigation_method": "optical"
    })
    assert response.status_code == 400
    assert "PII Detected" in response.json()["error"]

def test_clash_check():
    payload = {
        "items": [
            {"id": "nav_tower", "x": 0, "y": 0, "rotation": 0},
            {"id": "operating_table", "x": 100, "y": 0, "rotation": 0},
            {"id": "microscope", "x": 50, "y": 0, "rotation": 0}
        ]
    }
    response = client.post("/api/clash-check", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "clash"
    assert len(data["warnings"]) > 0

def test_auth_login():
    response = client.get("/auth/login")
    assert response.status_code == 200
    assert "url" in response.json()
    assert "workos.com" in response.json()["url"]

def test_sparring_endpoint():
    response = client.post("/api/sparring", json={
        "case_facts": "55M right frontal tumor",
        "neuronavigation_method": "optical"
    })
    assert response.status_code == 200
    data = response.json()
    assert "questions" in data
    assert "playbooks" in data
    assert "anaesthesia" in data["playbooks"]
    assert "radiology" in data["playbooks"]
    assert "neuro_icu" in data["playbooks"]

def test_dictate_endpoint():
    response = client.post("/api/dictate", json={})
    assert response.status_code == 200
    data = response.json()
    assert "transcript" in data

def test_image_upload_exif_strip():
    # Create a small dummy image in memory
    from PIL import Image
    img_io = io.BytesIO()
    img = Image.new("RGB", (100, 100), color="blue")
    img.save(img_io, format="JPEG")
    img_io.seek(0)
    
    response = client.post(
        "/api/upload-image",
        files={"file": ("test_scan.jpg", img_io, "image/jpeg")}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["metadata_stripped"] is True
    assert "Metadata Stripped" in data["badge"]

def test_surgeon_profile_endpoint():
    response = client.get("/api/surgeon-profile/surgeon_test_999")
    assert response.status_code == 200
    data = response.json()
    assert data["user_id"] == "surgeon_test_999"
    assert "past_surgeries" in data
    assert "time_loss_logs" in data
    assert "saved_images" in data

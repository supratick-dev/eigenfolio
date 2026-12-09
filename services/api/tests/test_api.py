from fastapi.testclient import TestClient

from eigenfolio_api.main import app

client = TestClient(app)


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_eig_endpoint_success() -> None:
    response = client.post("/v1/math/eig", json={"matrix": [[2, 1], [1, 2]]})
    assert response.status_code == 200
    data = response.json()
    assert len(data["values"]) == 2
    assert abs(data["values"][0] - 1.0) < 1e-10
    assert abs(data["values"][1] - 3.0) < 1e-10
    assert len(data["vectors"]) == 2


def test_eig_endpoint_rejects_non_square() -> None:
    response = client.post("/v1/math/eig", json={"matrix": [[1, 2, 3], [4, 5, 6]]})
    assert response.status_code == 422


def test_eig_endpoint_rejects_non_symmetric() -> None:
    response = client.post("/v1/math/eig", json={"matrix": [[1, 2], [0, 1]]})
    assert response.status_code == 422
    assert "symmetric" in response.text.lower()

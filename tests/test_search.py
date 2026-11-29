import os, sys
os.environ["EMBEDDER"] = "hash"
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from fastapi.testclient import TestClient
from app import app
c = TestClient(app)

def test_health():
    assert c.get("/health").json()["jobs_indexed"] >= 10

def test_search_returns_k_sorted():
    r = c.post("/search", json={"query": "spring boot microservices", "k": 3}).json()
    assert len(r) == 3 and r[0]["id"] == "j6"
    assert r[0]["score"] >= r[1]["score"] >= r[2]["score"]

def test_remote_filter():
    r = c.post("/search", json={"query": "python", "k": 10, "remote_only": True}).json()
    assert r and all(j["remote"] for j in r)

def test_incremental_add():
    c.post("/jobs", json=[{"id": "x1", "title": "Quantum Chef", "description": "cook with qubits", "skills": ["qubits"]}])
    r = c.post("/search", json={"query": "quantum chef qubits", "k": 1}).json()
    assert r[0]["id"] == "x1"

def test_min_score_returns_fewer():
    allr = c.post("/search", json={"query": "spring boot microservices", "k": 10}).json()
    thr = c.post("/search", json={"query": "spring boot microservices", "k": 10, "min_score": 0.5}).json()
    assert len(thr) < len(allr) and all(j["score"] >= 0.5 for j in thr)

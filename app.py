from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from embedder import get_embedder
from index import JobIndex

app = FastAPI(title="Semantic Job Search")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

index = JobIndex(get_embedder())
index.load("data/jobs.json")


class SearchReq(BaseModel):
    query: str
    k: int = Field(5, ge=1, le=20)
    remote_only: bool = False
    keyword_boost: float = Field(0.0, ge=0, le=0.5)
    min_score: float | None = Field(0.2, ge=-1, le=1)


class Job(BaseModel):
    id: str
    title: str
    description: str
    skills: list[str] = []
    remote: bool = False


@app.get("/health")
def health():
    return {"jobs_indexed": len(index.jobs)}


@app.post("/search")
def search(r: SearchReq):
    return index.search(r.query, r.k, r.remote_only, r.keyword_boost, r.min_score)


@app.post("/jobs")
def add_jobs(jobs: list[Job]):
    index.add([j.model_dump() for j in jobs])
    return {"jobs_indexed": len(index.jobs)}
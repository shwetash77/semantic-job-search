---
title: Semantic Job Search
sdk: docker
app_port: 7860
---

# Semantic Job Search API 
**Live demo:** **Live app:** https://semantic-job-search-theta.vercel.app/
**Live demo:** https://semantic-job-search-theta.vercel.app/ | **Figma design:** _add Figma link_

Embedding-based job search built with FastAPI. Jobs are embedded with
all-MiniLM-L6-v2 (sentence-transformers) and ranked by cosine similarity.
Supports incremental indexing (`POST /jobs`), remote-only filtering,
an optional skill-keyword hybrid boost, and a relevance threshold (`min_score`).

## Run
    pip install -r requirements.txt
    uvicorn app:app --reload
Then open http://localhost:8000/docs

## Evaluate
    python eval.py            # Recall@3, Precision, MRR
    python eval.py --sweep    # compare min_score thresholds

## Results (52 jobs, 24 hand-labelled queries, k=3)

| Method | Recall@3 | Precision | MRR |
|---|---|---|---|
| Keyword baseline (hashing) | 0.712 | 0.333 | 0.792 |
| Semantic (all-MiniLM-L6-v2) | 0.858 | 0.444 | 0.917 |
| Semantic + min_score 0.2 | 0.858 | 0.472 | 0.917 |

Recall before a label review was 0.833; I corrected four labels after reading the job descriptions.
Raising min_score past 0.3 trades recall for precision and returns no results for many short queries.

## Known limitations
- In-memory index; fine for thousands of jobs, not millions
- Small, hand-written eval set (24 queries)
- The model confuses data cleaning for ML training with analytics data work
- A fixed score cutoff is crude; a relative cutoff is a possible improvement
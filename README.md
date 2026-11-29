---
title: Semantic Job Search
sdk: docker
app_port: 7860
---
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
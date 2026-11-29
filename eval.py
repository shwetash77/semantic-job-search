"""Offline retrieval eval: Recall@k, Precision, MRR over labelled queries.
  python eval.py                       semantic
  python eval.py --boost 0.05          hybrid (semantic + skill keyword boost)
  python eval.py --min-score 0.3       drop weak matches (shows precision/recall trade-off)
  python eval.py --sweep               try several min-score thresholds
Keyword-only baseline (PowerShell):  $env:EMBEDDER="hash"; python eval.py"""
import json, argparse
from embedder import get_embedder
from index import JobIndex

p = argparse.ArgumentParser()
p.add_argument("--k", type=int, default=3)
p.add_argument("--boost", type=float, default=0.0)
p.add_argument("--min-score", type=float, default=None)
p.add_argument("--sweep", action="store_true")
a = p.parse_args()

idx = JobIndex(get_embedder()); idx.load("data/jobs.json")
qs = json.load(open("data/eval_queries.json"))

def run(min_score):
    recall, prec, rr, n = [], [], [], []
    for q in qs:
        res = idx.search(q["query"], a.k, keyword_boost=a.boost, min_score=min_score)
        ids = [r["id"] for r in res]; rel = set(q["relevant"])
        hits = len(rel & set(ids))
        recall.append(hits / len(rel))
        prec.append(hits / len(ids) if ids else 0.0)
        rr.append(next((1/(i+1) for i, x in enumerate(ids) if x in rel), 0))
        n.append(len(ids))
    m = len(qs)
    return (f"jobs={len(idx.jobs)} queries={m}  Recall@{a.k}={sum(recall)/m:.3f}  "
            f"Precision={sum(prec)/m:.3f}  MRR={sum(rr)/m:.3f}  avg_returned={sum(n)/m:.2f}  "
            f"boost={a.boost}  min_score={min_score}")

if a.sweep:
    for t in [None, 0.2, 0.3, 0.4, 0.5]:
        print(run(t))
else:
    print(run(a.min_score))

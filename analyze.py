import json
from embedder import get_embedder
from index import JobIndex

idx = JobIndex(get_embedder()); idx.load("data/jobs.json")
for q in json.load(open("data/eval_queries.json")):
    res = idx.search(q["query"], 3)
    ids = [r["id"] for r in res]
    if not set(q["relevant"]) <= set(ids):
        print(f"\nQUERY: {q['query']}  (expected {q['relevant']})")
        for r in res:
            print(f"   {r['id']:4} {r['score']:.2f}  {r['title']}")
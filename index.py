import json
import numpy as np

class JobIndex:
    """In-memory vector index. Supports incremental adds (jobs change constantly)."""
    def __init__(self, embedder):
        self.embedder = embedder
        self.jobs, self.vecs = [], np.zeros((0, 0), dtype=np.float32)

    @staticmethod
    def _text(j):
        return f"{j['title']}. {j['description']} Skills: {', '.join(j.get('skills', []))}"

    def add(self, jobs):
        if not jobs:
            return
        v = self.embedder.encode([self._text(j) for j in jobs])
        self.vecs = v if self.vecs.size == 0 else np.vstack([self.vecs, v])
        self.jobs.extend(jobs)

    def load(self, path):
        with open(path) as f:
            self.add(json.load(f))

    def search(self, query, k=5, remote_only=False, keyword_boost=0.0, min_score=None):
        if not self.jobs:
            return []
        q = self.embedder.encode([query])[0]
        scores = self.vecs @ q  # cosine (vectors are normalised)
        if keyword_boost:
            qt = set(query.lower().split())
            for i, j in enumerate(self.jobs):
                overlap = len(qt & {s.lower() for s in j.get("skills", [])})
                scores[i] += keyword_boost * overlap
        order = np.argsort(-scores)
        res = []
        for i in order:
            if min_score is not None and scores[i] < min_score:
                break  # sorted descending, nothing better follows
            if remote_only and not self.jobs[i].get("remote"):
                continue
            res.append({**self.jobs[i], "score": round(float(scores[i]), 4)})
            if len(res) == k:
                break
        return res

"""Embedding backends. Default: sentence-transformers (real semantic embeddings).
Fallback: hashing embedder (lexical only) so tests/CI run without downloading a model."""
import os, re, hashlib
import numpy as np

class HashEmbedder:
    dim = 512
    def encode(self, texts):
        out = np.zeros((len(texts), self.dim), dtype=np.float32)
        for i, t in enumerate(texts):
            for tok in re.findall(r"[a-z0-9+#]+", t.lower()):
                h = int(hashlib.md5(tok.encode()).hexdigest(), 16)
                out[i, h % self.dim] += 1.0
        n = np.linalg.norm(out, axis=1, keepdims=True)
        return out / np.maximum(n, 1e-9)

class STEmbedder:
    def __init__(self, name="sentence-transformers/all-MiniLM-L6-v2"):
        from sentence_transformers import SentenceTransformer
        self.model = SentenceTransformer(name)
    def encode(self, texts):
        return np.asarray(self.model.encode(texts, normalize_embeddings=True), dtype=np.float32)

def get_embedder():
    if os.getenv("EMBEDDER", "st") == "hash":
        return HashEmbedder()
    try:
        return STEmbedder()
    except Exception as e:
        print(f"[warn] sentence-transformers unavailable ({e}); using hash fallback")
        return HashEmbedder()

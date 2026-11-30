// Backend: POST /search -> [{ id, title, description, skills, remote, score }]
const BASE = (
  import.meta.env.VITE_API_URL || "https://semantic-job-search-4ww7.onrender.com"
).replace(/\/$/, "");

export async function searchJobs({ query, k = 5, remoteOnly = false }, signal) {
  const res = await fetch(`${BASE}/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, k, remote_only: remoteOnly }),
    signal,
  });
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  return res.json();
}

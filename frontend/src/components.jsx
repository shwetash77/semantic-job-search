import { useEffect, useRef, useState } from "react";

const EXAMPLES = [
  "keep a production service up and handle outages",
  "chatbot that answers questions from help docs",
  "design database tables and speed up slow queries",
];

export function SearchForm({ onSearch, busy }) {
  const [query, setQuery] = useState("");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [k, setK] = useState(5);
  const submit = (e) => {
    e.preventDefault();
    if (query.trim()) onSearch({ query: query.trim(), k, remoteOnly });
  };
  return (
    <form className="search" onSubmit={submit}>
      <label htmlFor="q" className="big-label">Describe the work you want</label>
      <input
        id="q"
        className="query"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="For example, build search that ranks results well"
        autoComplete="off"
      />
      <div className="examples">
        {EXAMPLES.map((ex) => (
          <button type="button" className="chip" key={ex} onClick={() => setQuery(ex)}>
            {ex}
          </button>
        ))}
      </div>
      <div className="controls">
        <label className="check">
          <input type="checkbox" checked={remoteOnly} onChange={(e) => setRemoteOnly(e.target.checked)} />
          Remote only
        </label>
        <label className="check">
          Results
          <select value={k} onChange={(e) => setK(Number(e.target.value))}>
            {[5, 10, 20].map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <button className="primary" type="submit" disabled={busy || !query.trim()}>
          Search jobs
        </button>
      </div>
    </form>
  );
}

function Score({ score }) {
  const pct = Math.max(0, Math.min(1, score)) * 100;
  return (
    <div className="score" title="Cosine similarity between your search and this job">
      <span className="meter" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
      <span>Match score {score.toFixed(2)}</span>
    </div>
  );
}

function Skills({ skills }) {
  return (
    <ul className="skills" aria-label="Skills">
      {skills.map((s) => <li key={s}>{s}</li>)}
    </ul>
  );
}

export function JobCard({ job, onOpen }) {
  return (
    <li className="card">
      <h3>
        <button className="link" onClick={() => onOpen(job)}>{job.title}</button>
      </h3>
      <p className="meta">{job.remote ? "Remote" : "On-site"}</p>
      <p className="snippet">{job.description}</p>
      <Skills skills={job.skills.slice(0, 4)} />
      <Score score={job.score} />
    </li>
  );
}

export function ResultsList({ jobs, onOpen }) {
  return (
    <section aria-label="Results">
      <p className="count" role="status">
        {jobs.length} {jobs.length === 1 ? "job" : "jobs"} found
      </p>
      <ul className="results">
        {jobs.map((j) => <JobCard key={j.id} job={j} onOpen={onOpen} />)}
      </ul>
    </section>
  );
}

export function JobDetail({ job, onBack }) {
  const ref = useRef(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <article className="detail">
      <button className="link back" onClick={onBack}>Back to results</button>
      <h2 ref={ref} tabIndex={-1}>{job.title}</h2>
      <p className="meta">{job.remote ? "Remote" : "On-site"}</p>
      <p className="full">{job.description}</p>
      <Skills skills={job.skills} />
      <Score score={job.score} />
    </article>
  );
}

export function Notice({ status, slow, onRetry }) {
  if (status === "idle")
    return <p className="notice">Describe a role in your own words. Matching uses meaning, not just keywords.</p>;
  if (status === "loading")
    return (
      <div className="notice" role="status">
        <div className="skeletons" aria-hidden="true"><i /><i /><i /></div>
        <p>Searching...</p>
        {slow && <p>Waking up the server. The first search can take up to a minute.</p>}
      </div>
    );
  if (status === "empty")
    return <p className="notice">No jobs match your search. Try different words or turn off Remote only.</p>;
  if (status === "error")
    return (
      <div className="notice error" role="alert">
        <p>We could not reach the search service.</p>
        <button className="primary" onClick={onRetry}>Retry search</button>
      </div>
    );
  return null;
}

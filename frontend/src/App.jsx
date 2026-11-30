import { useRef, useState } from "react";
import { searchJobs } from "./api";
import { SearchForm, ResultsList, JobDetail, Notice } from "./components";

export default function App() {
  const [status, setStatus] = useState("idle"); // idle | loading | done | empty | error
  const [jobs, setJobs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [slow, setSlow] = useState(false);
  const lastParams = useRef(null);
  const ctrl = useRef(null);

  async function run(params) {
    lastParams.current = params;
    ctrl.current?.abort();
    ctrl.current = new AbortController();
    setStatus("loading");
    setSlow(false);
    const timer = setTimeout(() => setSlow(true), 4000);
    try {
      const data = await searchJobs(params, ctrl.current.signal);
      setJobs(data);
      setStatus(data.length ? "done" : "empty");
    } catch (e) {
      if (e.name !== "AbortError") setStatus("error");
    } finally {
      clearTimeout(timer);
    }
  }

  return (
    <main>
      <header>
        <h1>Semantic Job Search</h1>
      </header>
      {selected ? (
        <JobDetail job={selected} onBack={() => setSelected(null)} />
      ) : (
        <>
          <SearchForm onSearch={run} busy={status === "loading"} />
          <Notice status={status} slow={slow} onRetry={() => run(lastParams.current)} />
          {status === "done" && <ResultsList jobs={jobs} onOpen={setSelected} />}
        </>
      )}
    </main>
  );
}

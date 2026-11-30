import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi, test, expect, afterEach } from "vitest";
import App from "./App";

const JOBS = [
  { id: "j1", title: "Backend Engineer, Payments", description: "Build payment APIs.",
    skills: ["python", "fastapi"], remote: true, score: 0.61 },
];
const ok = (data) => vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(data) }));
afterEach(() => vi.unstubAllGlobals());

async function search(text) {
  await userEvent.type(screen.getByLabelText(/describe the work/i), text);
  await userEvent.click(screen.getByRole("button", { name: /search jobs/i }));
}

test("shows results with a match score and sends the right request", async () => {
  const fetchMock = ok(JOBS);
  vi.stubGlobal("fetch", fetchMock);
  render(<App />);
  await userEvent.click(screen.getByLabelText(/remote only/i));
  await search("payments");
  expect(await screen.findByText("Backend Engineer, Payments")).toBeInTheDocument();
  expect(screen.getByText(/1 job found/i)).toBeInTheDocument();
  expect(screen.getByText(/match score 0.61/i)).toBeInTheDocument();
  const body = JSON.parse(fetchMock.mock.calls[0][1].body);
  expect(body).toEqual({ query: "payments", k: 5, remote_only: true });
});

test("shows an empty state when nothing matches", async () => {
  vi.stubGlobal("fetch", ok([]));
  render(<App />);
  await search("zzz");
  expect(await screen.findByText(/no jobs match your search/i)).toBeInTheDocument();
});

test("shows an error with a working retry", async () => {
  const fetchMock = vi.fn()
    .mockRejectedValueOnce(new Error("down"))
    .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(JOBS) });
  vi.stubGlobal("fetch", fetchMock);
  render(<App />);
  await search("payments");
  await userEvent.click(await screen.findByRole("button", { name: /retry search/i }));
  expect(await screen.findByText("Backend Engineer, Payments")).toBeInTheDocument();
});

test("opens a job's detail and returns to results", async () => {
  vi.stubGlobal("fetch", ok(JOBS));
  render(<App />);
  await search("payments");
  await userEvent.click(await screen.findByRole("button", { name: "Backend Engineer, Payments" }));
  expect(screen.getByRole("heading", { level: 2, name: /backend engineer/i })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: /back to results/i }));
  expect(screen.getByLabelText(/describe the work/i)).toBeInTheDocument();
});

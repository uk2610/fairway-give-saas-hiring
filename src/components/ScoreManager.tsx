"use client";

import { FormEvent, useEffect, useState } from "react";
import { Score } from "@/lib/types";

export function ScoreManager() {
  const [scores, setScores] = useState<Score[]>([]);
  const [value, setValue] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const setupMessage =
    "Supabase tables are missing. Run supabase/schema.sql in your Supabase SQL editor, then refresh.";

  useEffect(() => {
    let active = true;

    fetch("/api/scores")
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (!active) {
          return;
        }

        if (ok) {
          setScores(data.scores || []);
          setError(null);
        } else if (typeof data.error === "string" && data.error.includes("table")) {
          setError(setupMessage);
        } else if (typeof data.error === "string") {
          setError(data.error);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const response = await fetch("/api/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: Number(value), date }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      setError(
        typeof data.error === "string" && data.error.includes("table")
          ? setupMessage
          : data.error || "Failed to add score"
      );
      setLoading(false);
      return;
    }

    setScores(data.scores || []);
    setValue("");
    setDate("");
    setLoading(false);
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Stableford scores</h2>
      <p className="mt-1 text-sm text-slate-600">Max 5 scores, unique date per entry.</p>

      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input
          required
          min={1}
          max={45}
          type="number"
          placeholder="Score (1-45)"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 outline-none ring-rose-300 focus:ring"
        />
        <input
          required
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 outline-none ring-rose-300 focus:ring"
        />
        <button
          disabled={loading}
          className="rounded-xl bg-rose-600 px-4 py-2 font-medium text-white hover:bg-rose-700 disabled:opacity-60"
        >
          Add
        </button>
      </form>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <ul className="mt-4 space-y-2">
        {scores.map((score) => (
          <li
            key={score.id}
            className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2"
          >
            <span className="font-medium text-slate-900">{score.value}</span>
            <span className="text-sm text-slate-600">{score.score_date}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

"use client";

import { FormEvent, useEffect, useState } from "react";
import { Charity } from "@/lib/types";

type Selection = {
  charityId: string | null;
  contributionPercentage: number;
};

export function CharitySelector() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [selection, setSelection] = useState<Selection>({
    charityId: null,
    contributionPercentage: 10,
  });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const setupMessage =
    "Supabase tables are missing. Run supabase/schema.sql in your Supabase SQL editor, then refresh.";

  useEffect(() => {
    const load = async () => {
      const response = await fetch("/api/charities");
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(
          typeof data.error === "string" && data.error.includes("table")
            ? setupMessage
            : data.error || "Failed to load charities"
        );
        return;
      }
      setCharities(data.charities || []);
      if (data.selection) {
        setSelection(data.selection);
      }
    };

    void load();
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaved(false);
    setError(null);

    if (!selection.charityId) {
      setError("Select a charity");
      return;
    }

    const response = await fetch("/api/charity-selection", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(selection),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(
        typeof data.error === "string" && data.error.includes("table")
          ? setupMessage
          : data.error || "Failed to save"
      );
      return;
    }

    setSaved(true);
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Charity contribution</h2>
      <p className="mt-1 text-sm text-slate-600">Choose a charity and commit at least 10%.</p>

      <form onSubmit={submit} className="mt-4 space-y-3">
        <select
          value={selection.charityId ?? ""}
          onChange={(event) =>
            setSelection((previous) => ({ ...previous, charityId: event.target.value }))
          }
          className="w-full rounded-xl border border-slate-300 px-3 py-2"
          required
        >
          <option value="">Select charity</option>
          {charities.map((charity) => (
            <option key={charity.id} value={charity.id}>
              {charity.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          min={10}
          max={100}
          value={selection.contributionPercentage}
          onChange={(event) =>
            setSelection((previous) => ({
              ...previous,
              contributionPercentage: Number(event.target.value),
            }))
          }
          className="w-full rounded-xl border border-slate-300 px-3 py-2"
        />

        <button className="rounded-xl bg-rose-600 px-4 py-2 font-medium text-white hover:bg-rose-700">
          Save
        </button>
      </form>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {saved && <p className="mt-2 text-sm text-emerald-600">Saved successfully</p>}
    </section>
  );
}

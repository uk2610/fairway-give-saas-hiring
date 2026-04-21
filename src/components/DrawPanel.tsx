"use client";

import { useEffect, useState } from "react";
import { Draw, Winner } from "@/lib/types";

type DrawResponse = {
  draw: Draw | null;
};

type WinnersResponse = {
  winners: Winner[];
  totalWinnings: number;
};

export function DrawPanel() {
  const [state, setState] = useState<DrawResponse | null>(null);
  const [winnersState, setWinnersState] = useState<WinnersResponse>({ winners: [], totalWinnings: 0 });
  const [error, setError] = useState<string | null>(null);
  const [proofUrls, setProofUrls] = useState<Record<string, string>>({});
  const [savingWinnerId, setSavingWinnerId] = useState<string | null>(null);
  const setupMessage =
    "Supabase tables are missing. Run supabase/schema.sql in your Supabase SQL editor, then refresh.";

  useEffect(() => {
    let active = true;

    Promise.all([fetch("/api/draw/latest"), fetch("/api/winners")])
      .then(async ([drawResponse, winnersResponse]) => {
        const drawData = await drawResponse.json().catch(() => ({}));
        const winnersData = await winnersResponse.json().catch(() => ({}));

        if (!active) {
          return;
        }

        if (!drawResponse.ok || !winnersResponse.ok) {
          const candidateError = drawData.error || winnersData.error;
          setError(
            typeof candidateError === "string" && candidateError.includes("table")
              ? setupMessage
              : candidateError || "Failed to load draw"
          );
          return;
        }

        setState(drawData);
        setWinnersState({
          winners: winnersData.winners || [],
          totalWinnings: winnersData.totalWinnings || 0,
        });
      });

    return () => {
      active = false;
    };
  }, []);

  const submitProof = async (winnerId: string) => {
    const proofUrl = proofUrls[winnerId]?.trim();
    if (!proofUrl) {
      setError("Proof URL is required");
      return;
    }

    setSavingWinnerId(winnerId);
    setError(null);

    const response = await fetch("/api/winners/proof", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ winnerId, proofUrl }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(
        typeof data.error === "string" && data.error.includes("table")
          ? setupMessage
          : data.error || "Failed to submit proof"
      );
      setSavingWinnerId(null);
      return;
    }

    setWinnersState((previous) => ({
      ...previous,
      winners: previous.winners.map((winner) =>
        winner.id === winnerId
          ? {
              ...winner,
              proof_url: data.winner.proof_url,
              proof_status: data.winner.proof_status,
            }
          : winner
      ),
    }));

    setSavingWinnerId(null);
  };

  if (error) {
    return (
      <section className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">
        {error}
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Monthly draw</h2>
      <p className="mt-1 text-sm text-slate-600">Auto-matches against your latest 5 scores.</p>

      {state?.draw ? (
        <div className="mt-4 rounded-xl border border-slate-200 p-4">
          <p className="text-sm text-slate-600">Draw month: {state.draw.draw_month}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {state.draw.numbers.map((number) => (
              <span
                key={number}
                className="rounded-full bg-rose-100 px-3 py-1 text-sm font-medium text-rose-700"
              >
                {number}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-600">No draw has been run yet.</p>
      )}

      <p className="mt-4 text-sm text-slate-700">
        Total winnings: <span className="font-semibold">${winnersState.totalWinnings}</span>
      </p>

      <ul className="mt-3 space-y-2">
        {winnersState.winners.map((winner) => (
          <li
            key={winner.id}
            className="rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-700"
          >
            <p>
              {winner.tier} ({winner.match_count} matches) - ${winner.amount} - proof {winner.proof_status}
            </p>
            {winner.proof_status !== "approved" && (
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  placeholder="Proof URL"
                  value={proofUrls[winner.id] ?? winner.proof_url ?? ""}
                  onChange={(event) =>
                    setProofUrls((previous) => ({
                      ...previous,
                      [winner.id]: event.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
                <button
                  onClick={() => submitProof(winner.id)}
                  disabled={savingWinnerId === winner.id}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
                >
                  Submit proof
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

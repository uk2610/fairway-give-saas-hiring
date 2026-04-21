"use client";

import { FormEvent, useEffect, useState } from "react";

type AdminUser = {
  id: string;
  full_name: string | null;
  role: string;
  contribution_percentage: number;
  subscriptions: { status: string; plan_type: string; expiry_date: string }[];
};

type AdminCharity = {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
};

type AdminWinner = {
  id: string;
  tier: string;
  amount: number;
  proof_status: string;
  users: { full_name: string | null } | null;
  draws: { draw_month: string; numbers: number[] } | null;
};

export function AdminPanel() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [charities, setCharities] = useState<AdminCharity[]>([]);
  const [winners, setWinners] = useState<AdminWinner[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [charityName, setCharityName] = useState("");
  const [charityDescription, setCharityDescription] = useState("");

  const loadAll = async () => {
    const [usersResponse, charitiesResponse, winnersResponse] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/admin/charities"),
      fetch("/api/admin/winners"),
    ]);

    const usersData = await usersResponse.json();
    const charitiesData = await charitiesResponse.json();
    const winnersData = await winnersResponse.json();

    if (!usersResponse.ok || !charitiesResponse.ok || !winnersResponse.ok) {
      setError(usersData.error || charitiesData.error || winnersData.error || "Admin load failed");
      return;
    }

    setUsers(usersData.users || []);
    setCharities(charitiesData.charities || []);
    setWinners(winnersData.winners || []);
    setError(null);
  };

  useEffect(() => {
    let active = true;

    Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/admin/charities"),
      fetch("/api/admin/winners"),
    ])
      .then(async ([usersResponse, charitiesResponse, winnersResponse]) => {
        const usersData = await usersResponse.json();
        const charitiesData = await charitiesResponse.json();
        const winnersData = await winnersResponse.json();

        if (!active) {
          return;
        }

        if (!usersResponse.ok || !charitiesResponse.ok || !winnersResponse.ok) {
          setError(
            usersData.error || charitiesData.error || winnersData.error || "Admin load failed"
          );
          return;
        }

        setUsers(usersData.users || []);
        setCharities(charitiesData.charities || []);
        setWinners(winnersData.winners || []);
        setError(null);
      })
      .catch(() => {
        if (active) {
          setError("Admin load failed");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const runDraw = async () => {
    const response = await fetch("/api/admin/run-draw", { method: "POST" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(data.error || "Draw failed");
      return;
    }
    await loadAll();
  };

  const createCharity = async (event: FormEvent) => {
    event.preventDefault();
    const response = await fetch("/api/admin/charities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: charityName, description: charityDescription, isActive: true }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(data.error || "Failed to create charity");
      return;
    }
    setCharityName("");
    setCharityDescription("");
    await loadAll();
  };

  const setProofStatus = async (winnerId: string, proofStatus: "approved" | "rejected") => {
    const response = await fetch("/api/admin/winners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ winnerId, proofStatus }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(data.error || "Failed to update proof");
      return;
    }
    await loadAll();
  };

  return (
    <div className="space-y-6">
      {error && <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Run monthly draw</h2>
        <button onClick={runDraw} className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-white hover:bg-rose-700">
          Run draw now
        </button>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Manage charities</h2>
        <form onSubmit={createCharity} className="mt-3 grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
          <input
            required
            value={charityName}
            onChange={(event) => setCharityName(event.target.value)}
            placeholder="Charity name"
            className="rounded-xl border border-slate-300 px-3 py-2"
          />
          <input
            required
            value={charityDescription}
            onChange={(event) => setCharityDescription(event.target.value)}
            placeholder="Description"
            className="rounded-xl border border-slate-300 px-3 py-2"
          />
          <button className="rounded-xl bg-slate-900 px-4 py-2 text-white">Create</button>
        </form>
        <ul className="mt-4 space-y-2">
          {charities.map((charity) => (
            <li key={charity.id} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {charity.name} - {charity.is_active ? "active" : "inactive"}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Users</h2>
        <ul className="mt-3 space-y-2">
          {users.map((user) => (
            <li key={user.id} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {user.full_name || "Unnamed"} ({user.role}) - contribution {user.contribution_percentage}%
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Winners proof moderation</h2>
        <ul className="mt-3 space-y-3">
          {winners.map((winner) => (
            <li key={winner.id} className="rounded-xl border border-slate-200 px-3 py-3 text-sm">
              <p>
                {winner.users?.full_name || "Unknown user"} - {winner.tier} - ${winner.amount} - {winner.proof_status}
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => setProofStatus(winner.id, "approved")}
                  className="rounded-lg bg-emerald-600 px-3 py-1 text-white"
                >
                  Approve
                </button>
                <button
                  onClick={() => setProofStatus(winner.id, "rejected")}
                  className="rounded-lg bg-red-600 px-3 py-1 text-white"
                >
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

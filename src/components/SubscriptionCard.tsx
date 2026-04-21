"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function SubscriptionCard() {
  const [plan, setPlan] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const activate = async () => {
    setLoading(true);
    setError(null);

    const response = await fetch("/api/subscription/activate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planType: plan }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      setError(data.error || "Activation failed");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-900">Activate subscription</h1>
      <p className="mt-2 text-sm text-slate-600">Demo payment flow for assignment testing.</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button
          onClick={() => setPlan("monthly")}
          className={`rounded-2xl border p-4 text-left ${
            plan === "monthly" ? "border-rose-600 bg-rose-50" : "border-slate-300"
          }`}
        >
          <p className="font-medium text-slate-900">Monthly</p>
          <p className="text-sm text-slate-600">$15 / month</p>
        </button>
        <button
          onClick={() => setPlan("yearly")}
          className={`rounded-2xl border p-4 text-left ${
            plan === "yearly" ? "border-rose-600 bg-rose-50" : "border-slate-300"
          }`}
        >
          <p className="font-medium text-slate-900">Yearly</p>
          <p className="text-sm text-slate-600">$150 / year</p>
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <button
        onClick={activate}
        disabled={loading}
        className="mt-5 w-full rounded-xl bg-rose-600 px-4 py-2 font-medium text-white hover:bg-rose-700 disabled:opacity-60"
      >
        {loading ? "Processing..." : "Activate now"}
      </button>
    </section>
  );
}

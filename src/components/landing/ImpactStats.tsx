type Stat = {
  label: string;
  value: string;
  hint: string;
};

const STATS: Stat[] = [
  { label: "Total donated", value: "$284,300", hint: "Contributed by active members" },
  { label: "Active members", value: "12,480", hint: "Growing mission-driven community" },
  { label: "Charities supported", value: "37", hint: "Vetted organizations funded" },
];

export function ImpactStats() {
  return (
    <section className="mt-10 sm:mt-14">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-700">Impact in motion</p>
          <h2 className="mt-2 text-3xl font-semibold text-slate-900">Real outcomes, not vanity metrics</h2>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {STATS.map((stat, index) => (
          <article
            key={stat.label}
            className="card-lift fade-in-up rounded-3xl border border-white/80 bg-white/80 p-5 shadow-[0_18px_45px_-28px_rgba(15,23,42,0.4)] backdrop-blur"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <p className="text-sm text-slate-600">{stat.label}</p>
            <p className="mt-2 text-4xl font-semibold leading-none text-slate-900">{stat.value}</p>
            <p className="mt-3 text-sm text-slate-500">{stat.hint}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

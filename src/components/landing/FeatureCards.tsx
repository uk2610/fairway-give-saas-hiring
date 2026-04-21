type Feature = {
  title: string;
  description: string;
  accent: string;
  icon: React.ReactNode;
};

const FEATURES: Feature[] = [
  {
    title: "Performance momentum",
    description: "Your latest results stay front and center so progress feels visible and motivating.",
    accent: "from-rose-100 to-white",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 15l5-5 4 4 7-7" />
        <path d="M20 7h-5" />
      </svg>
    ),
  },
  {
    title: "Monthly reward rhythm",
    description: "Automated draw logic keeps excitement high with transparent win tiers every month.",
    accent: "from-amber-100 to-white",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M8 21h8" />
        <path d="M12 17v4" />
        <path d="M7 4h10l-1 7a4 4 0 0 1-8 0L7 4Z" />
      </svg>
    ),
  },
  {
    title: "Verified social impact",
    description: "Choose where your contribution goes and track purpose with every active subscription.",
    accent: "from-emerald-100 to-white",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z" />
      </svg>
    ),
  },
];

export function FeatureCards() {
  return (
    <section className="h-full rounded-[2rem] border border-white/75 bg-white/80 p-5 shadow-[0_20px_70px_-36px_rgba(15,23,42,0.45)] backdrop-blur sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Why members stay</p>
        <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 pulse-soft" />
      </div>

      <div className="space-y-3">
        {FEATURES.map((feature, index) => (
          <article
            key={feature.title}
            className="card-lift fade-in-up group rounded-3xl border border-slate-200/90 bg-gradient-to-br p-4 transition-all duration-300"
            style={{ animationDelay: `${index * 120}ms` }}
          >
            <div className={`rounded-2xl bg-gradient-to-br ${feature.accent} p-3`}>
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-0.5">
                {feature.icon}
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-900">{feature.title}</h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">{feature.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

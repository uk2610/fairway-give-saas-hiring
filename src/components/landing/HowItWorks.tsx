type Step = {
  title: string;
  description: string;
  icon: React.ReactNode;
};

const STEPS: Step[] = [
  {
    title: "Subscribe",
    description: "Choose your plan and unlock rewards + impact participation instantly.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M3 10h18" />
      </svg>
    ),
  },
  {
    title: "Enter scores",
    description: "Track performance with a fast, reliable flow designed for consistency.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M8 4h8" />
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M9 11h6M9 15h4" />
      </svg>
    ),
  },
  {
    title: "Win & support charity",
    description: "Compete in monthly draws while your contribution funds social change.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z" />
      </svg>
    ),
  },
];

export function HowItWorks() {
  return (
    <section className="mt-12 rounded-[2rem] border border-white/80 bg-white/75 p-6 shadow-[0_20px_60px_-34px_rgba(15,23,42,0.38)] backdrop-blur sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-700">How it works</p>
      <h2 className="mt-2 text-3xl font-semibold text-slate-900">Three steps to performance with purpose</h2>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {STEPS.map((step, idx) => (
          <article key={step.title} className="card-lift group rounded-3xl border border-slate-200 bg-white p-5 transition-all duration-300">
            <div className="inline-flex rounded-2xl bg-rose-50 p-3 text-rose-700 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105">
              {step.icon}
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Step {idx + 1}</p>
            <h3 className="mt-1 text-xl font-semibold text-slate-900">{step.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{step.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

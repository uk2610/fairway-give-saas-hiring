import Link from "next/link";

export function Hero() {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white/70 p-6 shadow-[0_20px_60px_-30px_rgba(15,23,42,0.35)] backdrop-blur sm:p-10">
      <div className="absolute -top-16 -right-10 h-40 w-40 rounded-full bg-rose-200/50 blur-2xl" />
      <div className="absolute -bottom-20 -left-12 h-48 w-48 rounded-full bg-amber-200/50 blur-3xl" />

      <div className="relative">
        <p className="inline-flex rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white">
          Performance x Purpose
        </p>

        <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
          Every score you submit can change someone&apos;s life.
        </h1>

        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-700 sm:text-lg">
          Join a subscription platform where disciplined performance unlocks monthly rewards,
          while every active member contributes to meaningful, transparent charity impact.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/signup"
            className="scale-on-hover rounded-full bg-rose-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-300/40 transition-all duration-300 hover:bg-rose-700"
          >
            Start making an impact
          </Link>
          <Link
            href="/login"
            className="scale-on-hover rounded-full border border-slate-300 bg-white/90 px-7 py-3 text-sm font-semibold text-slate-700 transition-all duration-300 hover:bg-slate-50"
          >
            Login
          </Link>
        </div>
      </div>
    </section>
  );
}

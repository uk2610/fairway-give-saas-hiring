import { NavBar } from "@/components/NavBar";
import { FeatureCards } from "@/components/landing/FeatureCards";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ImpactStats } from "@/components/landing/ImpactStats";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_8%_12%,#ffe4e6,transparent_35%),radial-gradient(circle_at_92%_10%,#fef3c7,transparent_35%),radial-gradient(circle_at_50%_95%,#e2e8f0,transparent_38%),#f8fafc]">
      <NavBar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <section className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-stretch">
          <Hero />
          <FeatureCards />
        </section>

        <ImpactStats />
        <HowItWorks />
      </main>
    </div>
  );
}

import { NavBar } from "@/components/NavBar";
import { SubscriptionCard } from "@/components/SubscriptionCard";

export default function SubscribePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar authenticated />
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <SubscriptionCard />
      </main>
    </div>
  );
}

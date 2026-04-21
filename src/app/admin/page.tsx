import { AdminPanel } from "@/components/AdminPanel";
import { NavBar } from "@/components/NavBar";

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar authenticated />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="mb-6 text-2xl font-semibold text-slate-900">Admin panel</h1>
        <AdminPanel />
      </main>
    </div>
  );
}

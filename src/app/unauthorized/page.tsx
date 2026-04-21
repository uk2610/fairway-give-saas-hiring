import Link from "next/link";
import { NavBar } from "@/components/NavBar";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar authenticated />
      <main className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-3xl font-semibold text-slate-900">Access denied</h1>
        <p className="mt-2 text-slate-600">You do not have permission to open this page.</p>
        <Link href="/dashboard" className="mt-6 inline-block rounded-xl bg-rose-600 px-5 py-2 text-white hover:bg-rose-700">
          Back to dashboard
        </Link>
      </main>
    </div>
  );
}

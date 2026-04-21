"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type Props = {
  authenticated?: boolean;
};

export function NavBar({ authenticated = false }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 backdrop-blur border-b border-slate-200/80 bg-white/80">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight text-slate-900">
          Fairway Give
        </Link>
        <div className="flex items-center gap-3 text-sm">
          {!authenticated && (
            <>
              <Link
                href="/login"
                className={pathname === "/login" ? "text-rose-700" : "text-slate-700 hover:text-slate-900"}
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"
              >
                Start
              </Link>
            </>
          )}
          {authenticated && (
            <>
              <Link
                href="/dashboard"
                className={pathname.startsWith("/dashboard") ? "text-rose-700" : "text-slate-700 hover:text-slate-900"}
              >
                Dashboard
              </Link>
              <Link
                href="/admin"
                className={pathname.startsWith("/admin") ? "text-rose-700" : "text-slate-700 hover:text-slate-900"}
              >
                Admin portal
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-full border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

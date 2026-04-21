import { AuthForm } from "@/components/AuthForm";
import { NavBar } from "@/components/NavBar";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />
      <main className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <AuthForm mode="login" />
      </main>
    </div>
  );
}

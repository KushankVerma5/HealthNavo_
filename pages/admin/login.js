import { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@healthnavo.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.push("/admin/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Head>
        <title>Admin Login | HealthNavo</title>
      </Head>
      <main className="flex min-h-screen items-center justify-center bg-teal-50/60 px-4">
        <div className="w-full max-w-sm rounded-card bg-white p-8 shadow-sm">
          <p className="font-display text-xl font-bold text-teal-900">HealthNavo Admin</p>
          <p className="mt-1 text-sm text-teal-900/60">Manage doctors, blogs and enquiries.</p>

          {error && <p className="mt-4 rounded-lg bg-clay-500/10 px-3 py-2 text-sm text-clay-500">{error}</p>}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-teal-900/60">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-teal-900/60">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-teal-700 py-2.5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="mt-4 text-xs text-teal-900/40">
            Default demo credentials: admin@healthnavo.com / Admin@123 — change this in{" "}
            <code>lib/db.js</code> before deploying.
          </p>
        </div>
      </main>
    </>
  );
}

import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowLeft, AlertTriangle, Mail, Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { BrandMark, Wordmark } from "@/components/ui/Brand";
import { InlineSpinner } from "@/components/ui/Loader";
import { useSettings } from "@/hooks/useSettings";

export default function Login() {
  const auth = useAuth();
  const { settings } = useSettings();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // If already signed in AND admin, redirect into dashboard.
  useEffect(() => {
    if (auth.ready && auth.session && auth.isAdmin) {
      // handled by render below
    }
  }, [auth.ready, auth.session, auth.isAdmin]);

  if (auth.ready && auth.session && auth.isAdmin) {
    return <Navigate to="/admin" replace state={{ from: location }} />;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await auth.signIn(email, password);
      await auth.refreshAdmin();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setSubmitting(false);
    }
  }

  // Authenticated but not admin
  const signedInButNotAdmin =
    auth.ready && auth.session && !auth.isAdmin && !auth.loading;

  return (
    <main className="relative grid min-h-screen overflow-hidden lg:grid-cols-2">
      {/* Left column: form */}
      <div className="relative flex flex-col justify-between p-8 md:p-12">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <BrandMark size={36} />
            <Wordmark name={settings.barbershop_name} />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-cream-100/55 hover:text-cream-50"
          >
            <ArrowLeft size={12} /> Back to site
          </Link>
        </div>

        <div className="mx-auto w-full max-w-md py-16">
          <span className="eyebrow">Staff Portal</span>
          <h1 className="mt-4 font-display text-4xl text-cream-50 md:text-5xl">
            Sign in to your dashboard
          </h1>
          <p className="mt-3 text-cream-100/65">
            Manage appointments, services, and the rhythm of your day.
          </p>

          {signedInButNotAdmin ? (
            <div className="mt-8 rounded-2xl border border-amber-300/30 bg-amber-300/10 p-5 text-amber-100">
              <div className="flex items-start gap-3">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-amber-50">
                    You are signed in, but you are not authorized as an admin.
                  </p>
                  <p className="mt-1 text-sm text-amber-100/75">
                    Ask the owner to add your account to the{" "}
                    <code className="rounded bg-black/20 px-1.5 py-0.5">
                      admin_users
                    </code>{" "}
                    table.
                  </p>
                  <button
                    onClick={() => auth.signOut()}
                    className="btn btn-ghost mt-4 px-4 py-2 text-xs"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-10 space-y-5">
              <div>
                <label className="label" htmlFor="login-email">Email</label>
                <div className="relative">
                  <Mail
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-100/40"
                  />
                  <input
                    id="login-email"
                    autoComplete="email"
                    required
                    type="email"
                    className="input pl-9"
                    placeholder="owner@shearsandsteel.co"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="login-password">Password</label>
                <div className="relative">
                  <Lock
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-100/40"
                  />
                  <input
                    id="login-password"
                    autoComplete="current-password"
                    required
                    type="password"
                    className="input pl-9"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              {error ? (
                <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-100">
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary w-full"
              >
                {submitting ? <InlineSpinner /> : "Sign in"}
              </button>

              <p className="text-center text-xs text-cream-100/45">
                Authentication powered by Supabase. No fake auth — accounts
                must exist as Supabase Auth users and be referenced in the
                admin_users table.
              </p>
            </form>
          )}
        </div>

        <p className="text-[11px] uppercase tracking-[0.24em] text-cream-100/30">
          © {new Date().getFullYear()} {settings.barbershop_name}
        </p>
      </div>

      {/* Right column: visual */}
      <div className="relative hidden overflow-hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1400&q=80"
          alt="Barbershop interior"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950/70 via-ink-950/40 to-bronze-900/40" />
        <div className="absolute inset-x-0 bottom-0 p-12">
          <p className="font-display text-3xl leading-tight text-cream-50">
            &ldquo;Run the chair like a craftsman. Run the shop like a
            studio.&rdquo;
          </p>
          <p className="mt-3 text-xs uppercase tracking-[0.32em] text-bronze-200/80">
            — House Philosophy
          </p>
        </div>
      </div>
    </main>
  );
}

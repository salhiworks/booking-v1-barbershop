import { AlertTriangle } from "lucide-react";

/** Shown instead of the site in a production build without Supabase settings. */
export function SetupScreen() {
  return (
    <main className="container-px mx-auto flex min-h-screen max-w-2xl items-center justify-center py-24">
      <div className="card-elevated w-full p-8 text-center">
        <span className="mx-auto inline-flex rounded-full border border-amber-300/30 bg-amber-300/10 p-2 text-amber-200">
          <AlertTriangle size={20} />
        </span>
        <h1 className="mt-4 font-display text-2xl text-cream-50">
          This website isn&apos;t connected to its database yet.
        </h1>
        <p className="mt-3 text-sm text-cream-100/70">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your
          hosting environment variables, then redeploy.
        </p>
      </div>
    </main>
  );
}

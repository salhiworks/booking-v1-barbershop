import { AlertTriangle } from "lucide-react";

export function ConfigNotice() {
  return (
    <div className="container-px mx-auto max-w-3xl py-24">
      <div className="card-elevated p-8">
        <div className="flex items-start gap-4">
          <span className="rounded-full border border-amber-300/30 bg-amber-300/10 p-2 text-amber-200">
            <AlertTriangle size={20} />
          </span>
          <div>
            <h2 className="font-display text-2xl text-cream-50">
              Supabase isn&apos;t connected yet
            </h2>
            <p className="mt-2 text-sm text-cream-100/70">
              Add your project credentials to{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-bronze-200">
                .env
              </code>{" "}
              and restart the dev server. The website and dashboard will start
              loading real data from your barbershop instantly.
            </p>
            <pre className="mt-5 overflow-x-auto rounded-xl border border-cream-100/10 bg-ink-900/80 p-4 font-mono text-xs text-cream-100/80">
{`VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...`}
            </pre>
            <p className="mt-4 text-xs uppercase tracking-[0.28em] text-cream-100/40">
              Then run the SQL from supabase/schema.sql
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

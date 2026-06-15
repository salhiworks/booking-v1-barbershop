import { useState } from "react";
import { Sparkles, X } from "lucide-react";

export function DemoBanner() {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className="fixed top-0 inset-x-0 z-[60] flex justify-center px-4 pt-3 pointer-events-none">
      <div className="pointer-events-auto flex w-full max-w-3xl items-center gap-3 rounded-full border border-bronze-300/30 bg-ink-900/85 px-4 py-2 text-xs text-cream-100/80 shadow-soft backdrop-blur-md">
        <Sparkles size={13} className="text-bronze-300 shrink-0" />
        <p className="flex-1">
          <span className="font-medium text-cream-50">Preview mode.</span>{" "}
          You&apos;re viewing a styled demo with seed data. Add your Supabase
          credentials to{" "}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-bronze-200">
            .env
          </code>{" "}
          to enable real bookings and the admin dashboard.
        </p>
        <button
          onClick={() => setHidden(true)}
          aria-label="Dismiss"
          className="shrink-0 rounded-full p-1 text-cream-100/55 transition hover:bg-white/10 hover:text-cream-50"
        >
          <X size={12} />
        </button>
      </div>
    </div>
  );
}

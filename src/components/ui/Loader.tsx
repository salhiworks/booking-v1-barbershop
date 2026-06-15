export function FullScreenLoader({ label }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-cream-100/70">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border border-bronze-400/20" />
        <div className="absolute inset-0 animate-spin rounded-full border-t-2 border-bronze-300" />
      </div>
      {label ? (
        <p className="text-xs uppercase tracking-[0.32em] text-cream-100/50">
          {label}
        </p>
      ) : null}
    </div>
  );
}

export function InlineSpinner({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    />
  );
}

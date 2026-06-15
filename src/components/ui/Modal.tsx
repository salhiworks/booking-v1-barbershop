import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: "sm" | "md" | "lg";
}

const SIZES = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl" };

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = "md",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-10 animate-fade-in">
      <div
        className="absolute inset-0 bg-ink-950/75 backdrop-blur-md"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${SIZES[width]} card-elevated overflow-hidden animate-fade-up`}
      >
        <div className="flex items-start justify-between gap-6 border-b border-cream-100/10 px-6 py-5">
          <div>
            <h3 className="font-display text-2xl text-cream-50">{title}</h3>
            {description ? (
              <p className="mt-1 text-sm text-cream-100/60">{description}</p>
            ) : null}
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-cream-100/15 bg-white/5 p-2 text-cream-100/70 transition hover:bg-white/10 hover:text-cream-50"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
        <div className="px-6 py-6">{children}</div>
        {footer ? (
          <div className="flex flex-wrap justify-end gap-3 border-t border-cream-100/10 bg-ink-900/40 px-6 py-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

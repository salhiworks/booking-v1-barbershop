import { Check, Clock3, X, CalendarCheck2 } from "lucide-react";
import type { AppointmentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const META: Record<
  AppointmentStatus,
  { label: string; tone: string; Icon: typeof Check }
> = {
  pending: {
    label: "Pending",
    tone: "border-amber-300/30 bg-amber-300/10 text-amber-200",
    Icon: Clock3,
  },
  confirmed: {
    label: "Confirmed",
    tone: "border-bronze-300/40 bg-bronze-400/10 text-bronze-200",
    Icon: CalendarCheck2,
  },
  completed: {
    label: "Completed",
    tone: "border-emerald-300/30 bg-emerald-400/10 text-emerald-200",
    Icon: Check,
  },
  cancelled: {
    label: "Cancelled",
    tone: "border-rose-300/30 bg-rose-400/10 text-rose-200",
    Icon: X,
  },
};

export function StatusBadge({
  status,
  className,
}: {
  status: AppointmentStatus;
  className?: string;
}) {
  const m = META[status];
  return (
    <span className={cn("badge", m.tone, className)}>
      <m.Icon size={11} strokeWidth={2.5} />
      {m.label}
    </span>
  );
}

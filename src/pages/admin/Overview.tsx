import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  Scissors,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { supabase } from "@/lib/supabase";
import type { AppointmentWithService, Service } from "@/lib/types";
import { formatPrice, formatTimeRangeLabel } from "@/lib/utils";
import { useSettings } from "@/hooks/useSettings";
import { businessToday, dateKey, resolveTimeZone } from "@/lib/businessTime";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { FullScreenLoader } from "@/components/ui/Loader";

export default function Overview() {
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<AppointmentWithService[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const { settings } = useSettings();
  // "Today" is the business's day (device date only if the zone is invalid).
  const zone = resolveTimeZone(settings);
  const today = dateKey(zone ? businessToday(zone) : new Date());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [aRes, sRes] = await Promise.all([
        supabase
          .from("appointments")
          .select("*, services(id,name,duration_minutes,price)")
          .order("appointment_date", { ascending: true })
          .order("start_time", { ascending: true }),
        supabase.from("services").select("*"),
      ]);
      if (cancelled) return;
      setAppointments((aRes.data ?? []) as AppointmentWithService[]);
      setServices(sRes.data ?? []);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const upcoming = appointments.filter(
      (a) =>
        a.status !== "cancelled" &&
        a.appointment_date >= today &&
        a.status !== "completed",
    );
    const todayList = upcoming.filter((a) => a.appointment_date === today);
    const pending = appointments.filter((a) => a.status === "pending");
    const completed = appointments.filter((a) => a.status === "completed");
    const activeServices = services.filter((s) => s.is_active);
    const projectedRevenue = upcoming.reduce(
      (sum, a) => sum + Number(a.services?.price ?? 0),
      0,
    );
    return {
      upcoming: upcoming.length,
      pending: pending.length,
      completed: completed.length,
      activeServices: activeServices.length,
      projectedRevenue,
      todayList,
    };
  }, [appointments, services, today]);

  if (loading) return <FullScreenLoader label="Loading workspace" />;

  const upcomingRows = appointments
    .filter(
      (a) =>
        a.status !== "cancelled" &&
        a.appointment_date >= today,
    )
    .slice(0, 6);

  return (
    <div className="space-y-10">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric
          icon={<CalendarDays size={16} />}
          label="Upcoming"
          value={stats.upcoming}
          hint={`${stats.todayList.length} today`}
        />
        <Metric
          icon={<Clock3 size={16} />}
          label="Pending"
          value={stats.pending}
          hint="Awaiting confirmation"
          tone="amber"
        />
        <Metric
          icon={<CheckCircle2 size={16} />}
          label="Completed"
          value={stats.completed}
          hint="All time"
          tone="emerald"
        />
        <Metric
          icon={<Scissors size={16} />}
          label="Active services"
          value={stats.activeServices}
          hint={`${services.length - stats.activeServices} inactive`}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="card-elevated lg:col-span-2">
          <div className="flex items-center justify-between border-b border-cream-100/8 px-6 py-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.32em] text-bronze-200/80">
                Up next
              </p>
              <h3 className="mt-1 font-display text-xl text-cream-50">
                The schedule ahead
              </h3>
            </div>
            <Link
              to="/admin/appointments"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-cream-100/55 hover:text-cream-50"
            >
              View all <ArrowUpRight size={12} />
            </Link>
          </div>
          {upcomingRows.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="font-display text-xl text-cream-50">
                The calendar is clear.
              </p>
              <p className="mt-1 text-sm text-cream-100/55">
                New bookings will appear here as they come in.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-cream-100/8">
              {upcomingRows.map((a) => (
                <li
                  key={a.id}
                  className="grid grid-cols-[auto_1fr_auto] items-center gap-4 px-6 py-4 transition hover:bg-white/[0.03]"
                >
                  <div className="rounded-xl border border-cream-100/10 bg-white/[0.03] px-3 py-2 text-center">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-cream-100/55">
                      {format(
                        parseISO(`${a.appointment_date}T00:00:00`),
                        "MMM",
                      )}
                    </p>
                    <p className="font-display text-xl text-cream-50">
                      {format(
                        parseISO(`${a.appointment_date}T00:00:00`),
                        "d",
                      )}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-cream-50">{a.full_name}</p>
                    <p className="truncate text-xs text-cream-100/55">
                      {a.services?.name ?? "—"} ·{" "}
                      {formatTimeRangeLabel(a.start_time, a.end_time)}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card-elevated p-6">
          <p className="text-[10px] uppercase tracking-[0.32em] text-bronze-200/80">
            Pipeline value
          </p>
          <h3 className="mt-1 font-display text-xl text-cream-50">
            Projected revenue
          </h3>
          <p className="mt-6 font-display text-5xl text-cream-50">
            {formatPrice(stats.projectedRevenue)}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-cream-100/55">
            <TrendingUp size={12} className="text-bronze-300" />
            Based on upcoming non-cancelled appointments
          </p>

          <div className="mt-8 space-y-3">
            <Link
              to="/admin/appointments"
              className="btn btn-soft w-full justify-between"
            >
              Manage appointments
              <ArrowUpRight size={14} />
            </Link>
            <Link
              to="/admin/services"
              className="btn btn-ghost w-full justify-between"
            >
              Edit services
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
  hint,
  tone = "bronze",
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint?: string;
  tone?: "bronze" | "amber" | "emerald";
}) {
  const tones = {
    bronze: "from-bronze-500/15 to-transparent text-bronze-200",
    amber: "from-amber-400/15 to-transparent text-amber-200",
    emerald: "from-emerald-400/15 to-transparent text-emerald-200",
  };
  return (
    <div className="card-elevated relative overflow-hidden p-6">
      <div
        className={`absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gradient-to-br ${tones[tone]} blur-2xl opacity-60`}
      />
      <div className="relative">
        <div className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cream-100/12 bg-white/[0.04] text-bronze-200">
          {icon}
        </div>
        <p className="mt-4 text-[10px] uppercase tracking-[0.28em] text-cream-100/45">
          {label}
        </p>
        <p className="mt-1 font-display text-4xl text-cream-50">{value}</p>
        {hint ? (
          <p className="mt-1 text-xs text-cream-100/55">{hint}</p>
        ) : null}
      </div>
    </div>
  );
}

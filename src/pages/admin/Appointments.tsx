import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Mail,
  Phone,
  Search,
  StickyNote,
  User,
  Filter,
  Trash2,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { supabase } from "@/lib/supabase";
import type {
  AppointmentStatus,
  AppointmentWithService,
} from "@/lib/types";
import { formatPrice, formatTimeRangeLabel } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/context/ToastContext";
import { FullScreenLoader } from "@/components/ui/Loader";

const STATUSES: AppointmentStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
];

export default function Appointments() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<AppointmentWithService[]>([]);
  const [filter, setFilter] = useState<AppointmentStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<AppointmentWithService | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function load() {
    const { data, error } = await supabase
      .from("appointments")
      .select("*, services(id,name,duration_minutes,price)")
      .order("appointment_date", { ascending: false })
      .order("start_time", { ascending: false });
    if (error) toast.error("Failed to load appointments", error.message);
    setRows((data ?? []) as AppointmentWithService[]);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  const visible = useMemo(() => {
    return rows.filter((a) => {
      if (filter !== "all" && a.status !== filter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.full_name.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q) ||
          (a.services?.name ?? "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rows, filter, search]);

  async function updateStatus(
    id: string,
    status: AppointmentStatus,
  ) {
    setSavingId(id);
    const { error } = await supabase
      .from("appointments")
      .update({ status })
      .eq("id", id);
    setSavingId(null);
    if (error) {
      // The row keeps its previous status; 23P01 = overlaps another booking.
      toast.error(
        "Couldn't update status",
        error.code === "23P01"
          ? "This time overlaps another booking."
          : error.message,
      );
      return;
    }
    toast.success("Appointment updated", `Marked as ${status}`);
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r)),
    );
    if (active?.id === id) setActive((a) => (a ? { ...a, status } : a));
  }

  async function destroy(id: string) {
    if (!confirm("Delete this appointment? This cannot be undone.")) return;
    const { error } = await supabase.from("appointments").delete().eq("id", id);
    if (error) {
      toast.error("Couldn't delete", error.message);
      return;
    }
    toast.success("Appointment removed");
    setRows((prev) => prev.filter((r) => r.id !== id));
    setActive(null);
  }

  if (loading) return <FullScreenLoader label="Loading appointments" />;

  const statusCount = (s: AppointmentStatus | "all") =>
    s === "all" ? rows.length : rows.filter((r) => r.status === s).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <FilterChip
            label="All"
            count={statusCount("all")}
            active={filter === "all"}
            onClick={() => setFilter("all")}
          />
          {STATUSES.map((s) => (
            <FilterChip
              key={s}
              label={s.charAt(0).toUpperCase() + s.slice(1)}
              count={statusCount(s)}
              active={filter === s}
              onClick={() => setFilter(s)}
            />
          ))}
        </div>
        <div className="relative max-w-xs">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-100/40"
          />
          <input
            className="input pl-9"
            placeholder="Search clients, services…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card-elevated overflow-hidden">
        {visible.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Filter
              size={20}
              className="mx-auto mb-3 text-cream-100/40"
            />
            <p className="font-display text-xl text-cream-50">
              No appointments match this view.
            </p>
            <p className="mt-1 text-sm text-cream-100/55">
              Try a different filter or clear the search.
            </p>
          </div>
        ) : (
          <div className="hidden lg:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-cream-100/8 text-left text-[10px] uppercase tracking-[0.22em] text-cream-100/45">
                  <th className="px-6 py-3 font-medium">Client</th>
                  <th className="px-6 py-3 font-medium">Service</th>
                  <th className="px-6 py-3 font-medium">When</th>
                  <th className="px-6 py-3 font-medium">Contact</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody>
                {visible.map((a) => (
                  <tr
                    key={a.id}
                    className="border-b border-cream-100/5 last:border-0 transition hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-4">
                      <p className="text-cream-50">{a.full_name}</p>
                      <p className="text-xs text-cream-100/45">
                        Booked{" "}
                        {format(parseISO(a.created_at), "MMM d, yyyy")}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-cream-100/75">
                      <p>{a.services?.name ?? "—"}</p>
                      <p className="text-xs text-bronze-200/80">
                        {a.services?.price
                          ? formatPrice(Number(a.services.price))
                          : ""}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-cream-100/75">
                      <p>
                        {format(
                          parseISO(`${a.appointment_date}T00:00:00`),
                          "EEE, MMM d",
                        )}
                      </p>
                      <p className="text-xs text-cream-100/45">
                        {formatTimeRangeLabel(a.start_time, a.end_time)}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-cream-100/75">
                      <p className="text-xs">{a.email}</p>
                      <p className="text-xs text-cream-100/45">{a.phone}</p>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setActive(a)}
                        className="text-xs uppercase tracking-[0.22em] text-bronze-200 hover:text-cream-50"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Mobile cards */}
        <div className="grid gap-3 p-4 lg:hidden">
          {visible.map((a) => (
            <button
              key={a.id}
              onClick={() => setActive(a)}
              className="card text-left p-4 transition hover:border-bronze-300/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-cream-50">{a.full_name}</p>
                  <p className="text-xs text-cream-100/55">
                    {a.services?.name ?? "—"}
                  </p>
                </div>
                <StatusBadge status={a.status} />
              </div>
              <div className="mt-3 flex items-center gap-3 text-xs text-cream-100/55">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays size={11} />
                  {format(
                    parseISO(`${a.appointment_date}T00:00:00`),
                    "MMM d",
                  )}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock3 size={11} />
                  {formatTimeRangeLabel(a.start_time, a.end_time)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Manage modal */}
      <Modal
        open={!!active}
        onClose={() => setActive(null)}
        title="Manage appointment"
        description={
          active
            ? `${active.full_name} · ${
                active.services?.name ?? "service removed"
              }`
            : ""
        }
        width="lg"
      >
        {active ? (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <DetailRow
                icon={<User size={14} />}
                label="Client"
                value={active.full_name}
              />
              <DetailRow
                icon={<CalendarDays size={14} />}
                label="Date"
                value={format(
                  parseISO(`${active.appointment_date}T00:00:00`),
                  "EEEE, MMM d, yyyy",
                )}
              />
              <DetailRow
                icon={<Clock3 size={14} />}
                label="Time"
                value={formatTimeRangeLabel(
                  active.start_time,
                  active.end_time,
                )}
              />
              <DetailRow
                icon={<Mail size={14} />}
                label="Email"
                value={active.email}
              />
              <DetailRow
                icon={<Phone size={14} />}
                label="Phone"
                value={active.phone}
              />
              <DetailRow
                icon={<StickyNote size={14} />}
                label="Notes"
                value={active.notes || "—"}
              />
            </div>

            <div>
              <p className="label">Update status</p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    onClick={() => updateStatus(active.id, s)}
                    disabled={savingId === active.id}
                    className={`rounded-full border px-3.5 py-1.5 text-xs uppercase tracking-[0.18em] transition ${
                      active.status === s
                        ? "border-bronze-300 bg-bronze-500/15 text-cream-50"
                        : "border-cream-100/12 bg-white/[0.03] text-cream-100/65 hover:border-cream-100/25 hover:text-cream-50"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-cream-100/10 pt-5">
              <button
                onClick={() => destroy(active.id)}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-rose-300 transition hover:text-rose-200"
              >
                <Trash2 size={12} />
                Delete appointment
              </button>
              <button
                onClick={() => setActive(null)}
                className="btn btn-soft px-5 py-2"
              >
                Done
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function FilterChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs uppercase tracking-[0.2em] transition ${
        active
          ? "border-bronze-300 bg-bronze-500/15 text-cream-50"
          : "border-cream-100/10 bg-white/[0.03] text-cream-100/65 hover:border-cream-100/25 hover:text-cream-50"
      }`}
    >
      {label}
      <span
        className={`rounded-full px-2 py-0.5 text-[10px] ${
          active
            ? "bg-bronze-300 text-ink-950"
            : "bg-white/10 text-cream-100/70"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-cream-100/10 bg-white/[0.03] p-4">
      <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-cream-100/50">
        <span className="text-bronze-300">{icon}</span>
        {label}
      </p>
      <p className="mt-1.5 text-sm text-cream-50">{value}</p>
    </div>
  );
}

import { useEffect, useState } from "react";
import { CalendarOff, Plus, Trash2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { supabase } from "@/lib/supabase";
import type { BlockedDate } from "@/lib/types";
import { useSettings } from "@/hooks/useSettings";
import { businessToday, dateKey, resolveTimeZone } from "@/lib/businessTime";
import { useToast } from "@/context/ToastContext";
import { FullScreenLoader, InlineSpinner } from "@/components/ui/Loader";

export default function BlockedDatesPage() {
  const toast = useToast();
  const [rows, setRows] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);

  const { settings } = useSettings();
  // Defaults to the business's today (device date only if the zone is invalid).
  const zone = resolveTimeZone(settings);
  const [pickedDate, setDate] = useState<string | null>(null);
  const date = pickedDate ?? dateKey(zone ? businessToday(zone) : new Date());
  const [reason, setReason] = useState("");
  const [adding, setAdding] = useState(false);

  async function load() {
    const { data, error } = await supabase
      .from("blocked_dates")
      .select("*")
      .order("blocked_date", { ascending: true });
    if (error) toast.error("Failed to load blocked dates", error.message);
    setRows(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function add() {
    if (!date) return;
    setAdding(true);
    const { error } = await supabase
      .from("blocked_dates")
      .insert({ blocked_date: date, reason: reason.trim() || null });
    setAdding(false);
    if (error) {
      toast.error("Couldn't block date", error.message);
      return;
    }
    toast.success("Date blocked", "Bookings for this day are now disabled.");
    setReason("");
    void load();
  }

  async function remove(id: string) {
    const { error } = await supabase.from("blocked_dates").delete().eq("id", id);
    if (error) {
      toast.error("Couldn't unblock", error.message);
      return;
    }
    toast.success("Date unblocked");
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  if (loading) return <FullScreenLoader label="Loading blocked dates" />;

  return (
    <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
      <div className="card-elevated p-6">
        <p className="text-[10px] uppercase tracking-[0.32em] text-bronze-200/80">
          Block a date
        </p>
        <h3 className="mt-1 font-display text-xl text-cream-50">
          Holidays, training, or rest days
        </h3>
        <div className="mt-5 space-y-4">
          <div>
            <label className="label" htmlFor="blocked-date">Date</label>
            <input
              id="blocked-date"
              type="date"
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="blocked-reason">Reason (optional)</label>
            <input
              id="blocked-reason"
              className="input"
              placeholder="Holiday, training day, family event…"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <button
            onClick={add}
            disabled={adding || !date}
            className="btn btn-primary w-full"
          >
            {adding ? <InlineSpinner /> : <Plus size={14} />}
            Block this date
          </button>
        </div>
      </div>

      <div className="card-elevated overflow-hidden">
        <div className="border-b border-cream-100/8 px-6 py-4">
          <p className="text-[10px] uppercase tracking-[0.32em] text-bronze-200/80">
            Blocked dates
          </p>
          <h3 className="mt-1 font-display text-xl text-cream-50">
            {rows.length} date{rows.length === 1 ? "" : "s"} closed
          </h3>
        </div>
        {rows.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <CalendarOff
              size={20}
              className="mx-auto mb-3 text-cream-100/40"
            />
            <p className="font-display text-xl text-cream-50">
              No blocked dates
            </p>
            <p className="mt-1 text-sm text-cream-100/55">
              Add a date on the left to close it for bookings.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-cream-100/8">
            {rows.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-4 px-6 py-4"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-xl border border-cream-100/10 bg-white/[0.03] px-3 py-2 text-center">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-cream-100/55">
                      {format(parseISO(r.blocked_date), "MMM")}
                    </p>
                    <p className="font-display text-xl text-cream-50">
                      {format(parseISO(r.blocked_date), "d")}
                    </p>
                  </div>
                  <div>
                    <p className="text-cream-50">
                      {format(parseISO(r.blocked_date), "EEEE, MMMM d, yyyy")}
                    </p>
                    <p className="text-xs text-cream-100/55">
                      {r.reason ?? "Closed"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => remove(r.id)}
                  className="inline-flex items-center gap-2 rounded-full border border-cream-100/12 bg-white/5 px-3.5 py-1.5 text-xs uppercase tracking-[0.18em] text-cream-100/65 transition hover:border-rose-300/40 hover:text-rose-200"
                >
                  <Trash2 size={12} />
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

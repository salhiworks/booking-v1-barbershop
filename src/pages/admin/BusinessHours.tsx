import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { BusinessHour } from "@/lib/types";
import { WEEKDAY_NAMES } from "@/lib/utils";
import { useToast } from "@/context/ToastContext";
import { FullScreenLoader, InlineSpinner } from "@/components/ui/Loader";

export default function BusinessHoursPage() {
  const toast = useToast();
  const [rows, setRows] = useState<BusinessHour[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data, error } = await supabase
      .from("business_hours")
      .select("*")
      .order("weekday", { ascending: true });
    if (error) toast.error("Failed to load hours", error.message);
    let list = data ?? [];
    // Ensure every weekday is represented (0-6)
    const present = new Set(list.map((r) => r.weekday));
    for (let i = 0; i < 7; i++) {
      if (!present.has(i)) {
        list.push({
          id: `tmp-${i}`,
          weekday: i,
          is_open: i !== 0,
          start_time: "09:00",
          end_time: "19:00",
        });
      }
    }
    list.sort((a, b) => a.weekday - b.weekday);
    setRows(list);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  function update(weekday: number, patch: Partial<BusinessHour>) {
    setRows((prev) =>
      prev.map((r) => (r.weekday === weekday ? { ...r, ...patch } : r)),
    );
  }

  async function saveAll() {
    setSaving(true);
    const payload = rows.map((r) => ({
      weekday: r.weekday,
      is_open: r.is_open,
      start_time: r.start_time.slice(0, 5),
      end_time: r.end_time.slice(0, 5),
    }));
    const { error } = await supabase
      .from("business_hours")
      .upsert(payload, { onConflict: "weekday" });
    setSaving(false);
    if (error) return toast.error("Couldn't save hours", error.message);
    toast.success("Business hours updated");
    void load();
  }

  if (loading) return <FullScreenLoader label="Loading hours" />;

  return (
    <div className="space-y-6">
      <div className="card-elevated">
        <div className="border-b border-cream-100/8 px-6 py-4">
          <p className="text-[10px] uppercase tracking-[0.32em] text-bronze-200/80">
            Weekly schedule
          </p>
          <h3 className="mt-1 font-display text-xl text-cream-50">
            When are you open?
          </h3>
          <p className="mt-1 text-sm text-cream-100/55">
            These hours feed directly into the public booking calendar.
          </p>
        </div>

        <ul className="divide-y divide-cream-100/8">
          {rows.map((r) => (
            <li
              key={r.weekday}
              className="grid grid-cols-1 items-center gap-4 px-6 py-4 md:grid-cols-[160px_120px_1fr_1fr]"
            >
              <div>
                <p className="font-display text-lg text-cream-50">
                  {WEEKDAY_NAMES[r.weekday]}
                </p>
                <p className="text-xs text-cream-100/45">
                  {r.is_open ? "Open" : "Closed"}
                </p>
              </div>
              <div>
                <button
                  onClick={() => update(r.weekday, { is_open: !r.is_open })}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    r.is_open ? "bg-bronze-400" : "bg-cream-100/15"
                  }`}
                  type="button"
                  aria-label={r.is_open ? "Close day" : "Open day"}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-cream-50 transition ${
                      r.is_open ? "left-5" : "left-0.5"
                    }`}
                  />
                </button>
              </div>
              <div className={r.is_open ? "" : "opacity-40"}>
                <label className="label" htmlFor={`hours-${r.weekday}-opens`}>Opens</label>
                <input
                  id={`hours-${r.weekday}-opens`}
                  type="time"
                  className="input"
                  disabled={!r.is_open}
                  value={r.start_time.slice(0, 5)}
                  onChange={(e) =>
                    update(r.weekday, { start_time: e.target.value })
                  }
                />
              </div>
              <div className={r.is_open ? "" : "opacity-40"}>
                <label className="label" htmlFor={`hours-${r.weekday}-closes`}>Closes</label>
                <input
                  id={`hours-${r.weekday}-closes`}
                  type="time"
                  className="input"
                  disabled={!r.is_open}
                  value={r.end_time.slice(0, 5)}
                  onChange={(e) =>
                    update(r.weekday, { end_time: e.target.value })
                  }
                />
              </div>
            </li>
          ))}
        </ul>

        <div className="flex justify-end border-t border-cream-100/8 bg-ink-900/40 px-6 py-4">
          <button onClick={saveAll} disabled={saving} className="btn btn-primary">
            {saving ? <InlineSpinner /> : <Save size={14} />}
            Save schedule
          </button>
        </div>
      </div>
    </div>
  );
}

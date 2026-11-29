import { useEffect, useId, useState } from "react";
import { Save, Building2, Mail, MapPin, Phone, Timer } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { DEFAULT_TIME_ZONE, timeZoneOptions } from "@/lib/businessTime";
import type { BarbershopSettings } from "@/lib/types";
import { useToast } from "@/context/ToastContext";
import { FullScreenLoader, InlineSpinner } from "@/components/ui/Loader";

const TZ_REMINDER_KEY = "bookingV1:tzReminderDismissed";

export default function SettingsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [row, setRow] = useState<BarbershopSettings | null>(null);
  // The saved time zone (not the unsaved select value) drives the reminder.
  const [savedZone, setSavedZone] = useState<string | null>(null);
  const [tzReminderDismissed, setTzReminderDismissed] = useState(() => {
    try {
      return localStorage.getItem(TZ_REMINDER_KEY) === "1";
    } catch {
      return false;
    }
  });

  function dismissTzReminder() {
    setTzReminderDismissed(true);
    try {
      localStorage.setItem(TZ_REMINDER_KEY, "1");
    } catch {
      // Storage unavailable: hide it for this visit only.
    }
  }

  async function load() {
    const { data, error } = await supabase
      .from("barbershop_settings")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (error) toast.error("Failed to load settings", error.message);
    if (!data) {
      // Insert a default row so the admin always has something to edit.
      const { data: created, error: insErr } = await supabase
        .from("barbershop_settings")
        .insert({
          barbershop_name: "Shears & Steel",
          slot_interval_minutes: 30,
          booking_notice_hours: 2,
        })
        .select()
        .single();
      if (insErr) toast.error("Couldn't create settings", insErr.message);
      setRow(created ?? null);
      setSavedZone(created?.time_zone ?? null);
    } else {
      setRow(data);
      setSavedZone(data.time_zone ?? null);
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  function update<K extends keyof BarbershopSettings>(
    key: K,
    value: BarbershopSettings[K],
  ) {
    if (!row) return;
    setRow({ ...row, [key]: value });
  }

  async function save() {
    if (!row) return;
    if (!row.barbershop_name.trim()) {
      toast.error("Barbershop name is required");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("barbershop_settings")
      .update({
        barbershop_name: row.barbershop_name.trim(),
        barbershop_email: row.barbershop_email,
        barbershop_phone: row.barbershop_phone,
        barbershop_address: row.barbershop_address,
        slot_interval_minutes: row.slot_interval_minutes,
        booking_notice_hours: row.booking_notice_hours,
        time_zone: row.time_zone,
      })
      .eq("id", row.id);
    setSaving(false);
    if (error) return toast.error("Couldn't save settings", error.message);
    setSavedZone(row.time_zone ?? null);
    toast.success("Settings saved", "The public site is up to date.");
  }

  if (loading || !row) return <FullScreenLoader label="Loading settings" />;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="card-elevated overflow-hidden">
        <div className="border-b border-cream-100/8 px-6 py-4">
          <p className="text-[10px] uppercase tracking-[0.32em] text-bronze-200/80">
            Brand
          </p>
          <h3 className="mt-1 font-display text-xl text-cream-50">
            Barbershop identity
          </h3>
          <p className="mt-1 text-sm text-cream-100/55">
            These details appear across your public site and confirmation
            emails.
          </p>
        </div>
        <div className="grid gap-5 p-6 md:grid-cols-2">
          <Field
            label="Barbershop name"
            icon={<Building2 size={14} />}
            value={row.barbershop_name}
            onChange={(v) => update("barbershop_name", v)}
            colSpan={2}
          />
          <Field
            label="Email"
            icon={<Mail size={14} />}
            value={row.barbershop_email ?? ""}
            onChange={(v) => update("barbershop_email", v || null)}
            placeholder="hello@yourshop.co"
          />
          <Field
            label="Phone"
            icon={<Phone size={14} />}
            value={row.barbershop_phone ?? ""}
            onChange={(v) => update("barbershop_phone", v || null)}
            placeholder="+1 (555) 010-0000"
          />
          <Field
            label="Address"
            icon={<MapPin size={14} />}
            value={row.barbershop_address ?? ""}
            onChange={(v) => update("barbershop_address", v || null)}
            placeholder="128 Oak Street, Brooklyn, NY"
            colSpan={2}
          />
        </div>

        <div className="border-t border-cream-100/8 px-6 py-4">
          <p className="text-[10px] uppercase tracking-[0.32em] text-bronze-200/80">
            Booking
          </p>
          <h3 className="mt-1 font-display text-xl text-cream-50">
            Scheduling rules
          </h3>
        </div>
        <div className="grid gap-5 p-6 md:grid-cols-2">
          <NumberField
            label="Slot interval (minutes)"
            icon={<Timer size={14} />}
            value={row.slot_interval_minutes}
            min={5}
            step={5}
            onChange={(v) => update("slot_interval_minutes", v)}
            hint="How frequently your booking page offers start times."
          />
          <NumberField
            label="Booking notice (hours)"
            icon={<Timer size={14} />}
            value={row.booking_notice_hours}
            min={0}
            step={1}
            onChange={(v) => update("booking_notice_hours", v)}
            hint="Earliest a client can book before a service begins."
          />
          <div>
            <label className="label" htmlFor="settings-time-zone">Time Zone</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-cream-100/40">
                <Timer size={14} />
              </span>
              <select
                id="settings-time-zone"
                className="input pl-9"
                value={row.time_zone ?? ""}
                onChange={(e) => update("time_zone", e.target.value)}
              >
                {timeZoneOptions(row.time_zone).map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-1.5 text-xs text-cream-100/45">
              Bookings, availability and booking notice use this time zone.
            </p>
            {savedZone === DEFAULT_TIME_ZONE && !tzReminderDismissed ? (
              <p className="mt-1.5 text-xs text-cream-100/45">
                Is this your business&apos;s time zone? The sample setup uses{" "}
                {DEFAULT_TIME_ZONE}. Choose yours so available times and booking
                notice are right.{" "}
                <button
                  type="button"
                  onClick={dismissTzReminder}
                  className="text-bronze-200 hover:text-cream-50"
                >
                  It&apos;s correct
                </button>
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex justify-end border-t border-cream-100/8 bg-ink-900/40 px-6 py-4">
          <button onClick={save} disabled={saving} className="btn btn-primary">
            {saving ? <InlineSpinner /> : <Save size={14} />}
            Save settings
          </button>
        </div>
      </div>

      <aside className="card-elevated p-6">
        <p className="text-[10px] uppercase tracking-[0.32em] text-bronze-200/80">
          Live preview
        </p>
        <h3 className="mt-1 font-display text-xl text-cream-50">
          What clients see
        </h3>
        <div className="mt-5 space-y-3 rounded-2xl border border-cream-100/10 bg-white/[0.03] p-5">
          <p className="font-display text-2xl text-cream-50">
            {row.barbershop_name || "—"}
          </p>
          <div className="space-y-2 text-sm text-cream-100/70">
            {row.barbershop_address ? (
              <p className="flex items-start gap-2">
                <MapPin size={14} className="mt-1 text-bronze-300" />
                {row.barbershop_address}
              </p>
            ) : null}
            {row.barbershop_phone ? (
              <p className="flex items-start gap-2">
                <Phone size={14} className="mt-1 text-bronze-300" />
                {row.barbershop_phone}
              </p>
            ) : null}
            {row.barbershop_email ? (
              <p className="flex items-start gap-2">
                <Mail size={14} className="mt-1 text-bronze-300" />
                {row.barbershop_email}
              </p>
            ) : null}
          </div>
          <p className="border-t border-cream-100/10 pt-3 text-xs text-cream-100/50">
            Slots every{" "}
            <span className="text-cream-50">
              {row.slot_interval_minutes} min
            </span>{" "}
            · {row.booking_notice_hours}h advance notice
          </p>
        </div>
      </aside>
    </div>
  );
}

function Field({
  label,
  icon,
  value,
  onChange,
  placeholder,
  colSpan,
  hint,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  colSpan?: 2;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className={colSpan === 2 ? "md:col-span-2" : ""}>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-cream-100/40">
          {icon}
        </span>
        <input
          id={id}
          className="input pl-9"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {hint ? (
        <p className="mt-1.5 text-xs text-cream-100/45">{hint}</p>
      ) : null}
    </div>
  );
}

function NumberField({
  label,
  icon,
  value,
  onChange,
  min,
  step,
  hint,
}: {
  label: string;
  icon: React.ReactNode;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  step?: number;
  hint?: string;
}) {
  const id = useId();
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-cream-100/40">
          {icon}
        </span>
        <input
          id={id}
          type="number"
          className="input pl-9"
          value={value}
          min={min}
          step={step}
          onChange={(e) => onChange(Number(e.target.value || 0))}
        />
      </div>
      {hint ? (
        <p className="mt-1.5 text-xs text-cream-100/45">{hint}</p>
      ) : null}
    </div>
  );
}

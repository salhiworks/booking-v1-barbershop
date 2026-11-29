import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock3,
  Mail,
  Phone,
  Scissors,
  User,
} from "lucide-react";
import { addDays, format, isSameDay, isBefore } from "date-fns";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type {
  Appointment,
  BarbershopSettings,
  BlockedDate,
  BusinessHour,
  Service,
  TimeSlot,
} from "@/lib/types";
import {
  formatDuration,
  formatPrice,
  toDateString,
  toTimeString,
} from "@/lib/utils";
import { buildAvailableSlots } from "@/lib/availability";
import {
  DEFAULT_TIME_ZONE,
  businessNow,
  businessToday,
  parseDateKey,
  resolveTimeZone,
} from "@/lib/businessTime";
import { IMAGES, imageForService } from "@/lib/images";
import { InlineSpinner } from "@/components/ui/Loader";
import { useToast } from "@/context/ToastContext";
import {
  DEMO_BLOCKED_DATES,
  DEMO_BUSINESS_HOURS,
  DEMO_SERVICES,
  DEMO_SETTINGS,
} from "@/lib/demo";

export interface BookingHandle {
  selectService: (s: Service) => void;
}

const STEPS = ["Service", "Date & Time", "Your Details", "Confirmation"];

export const Booking = forwardRef<BookingHandle>(function Booking(_props, ref) {
  const toast = useToast();
  const [step, setStep] = useState(0);

  const [services, setServices] = useState<Service[]>([]);
  const [businessHours, setBusinessHours] = useState<BusinessHour[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [settings, setSettings] = useState<BarbershopSettings | null>(null);
  const [appointments, setAppointments] = useState<
    Pick<Appointment, "appointment_date" | "start_time" | "end_time">[]
  >([]);
  const [busyRefresh, setBusyRefresh] = useState(0);
  // "ready" only once busy times have loaded: an error never means "all free".
  const [busyState, setBusyState] = useState<
    "loading" | "ready" | "missing" | "error"
  >(isSupabaseConfigured ? "loading" : "ready");
  const [loadingMeta, setLoadingMeta] = useState(true);
  // "missing" = the tables don't exist yet (a fresh Supabase project).
  const [metaError, setMetaError] = useState<false | "missing" | "error">(false);
  const [metaReload, setMetaReload] = useState(0);

  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(() =>
    addDays(businessToday(DEFAULT_TIME_ZONE), 1),
  );
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmedAppointment, setConfirmedAppointment] =
    useState<Appointment | null>(null);

  useImperativeHandle(ref, () => ({
    selectService: (s) => {
      setSelectedService(s);
      setStep(1);
      setSelectedSlot(null);
      setConfirmedAppointment(null);
      requestAnimationFrame(() => {
        document
          .getElementById("booking")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    },
  }));

  // Load core data
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setServices(DEMO_SERVICES);
      setBusinessHours(DEMO_BUSINESS_HOURS);
      setBlockedDates(DEMO_BLOCKED_DATES);
      setSettings(DEMO_SETTINGS);
      setLoadingMeta(false);
      return;
    }
    let cancelled = false;
    setLoadingMeta(true);
    setMetaError(false);
    (async () => {
      const [servicesRes, hoursRes, blockedRes, settingsRes] =
        await Promise.all([
          supabase
            .from("services")
            .select("*")
            .eq("is_active", true)
            .order("price", { ascending: true }),
          supabase.from("business_hours").select("*"),
          supabase.from("blocked_dates").select("*"),
          supabase
            .from("barbershop_settings")
            .select("*")
            .order("created_at", { ascending: true })
            .limit(1)
            .maybeSingle(),
        ]);
      if (cancelled) return;
      if (
        servicesRes.error ||
        hoursRes.error ||
        blockedRes.error ||
        settingsRes.error
      ) {
        // Never fall back to demo data on a live site.
        const missingTable = [servicesRes, hoursRes, blockedRes, settingsRes].some(
          (r) => r.error?.code === "PGRST205" || r.error?.code === "42P01",
        );
        setMetaError(missingTable ? "missing" : "error");
        setLoadingMeta(false);
        return;
      }
      setServices(servicesRes.data ?? []);
      setBusinessHours(hoursRes.data ?? []);
      setBlockedDates(blockedRes.data ?? []);
      setSettings(settingsRes.data ?? null);
      const zone = resolveTimeZone(settingsRes.data);
      if (zone) setSelectedDate(addDays(businessToday(zone), 1));
      setLoadingMeta(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [metaReload]);

  // The business's time zone (null = booking shows a setup message).
  const timeZone = loadingMeta || metaError ? null : resolveTimeZone(settings);

  // Refresh appointments when the date changes
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    setBusyState("loading");
    (async () => {
      const dateStr = toDateString(selectedDate);
      // Busy times only (no customer details), from the get_booked_slots
      // function in supabase/schema.sql. Visitors cannot read bookings.
      const { data, error } = await supabase.rpc("get_booked_slots", {
        p_from: dateStr,
        p_to: dateStr,
      });
      if (cancelled) return;
      if (error) {
        // Never show "all free" when busy times are unknown.
        setAppointments([]);
        setBusyState(
          error.code === "PGRST202" || error.code === "42883"
            ? "missing"
            : "error",
        );
        return;
      }
      setAppointments(
        (data as Pick<Appointment, "appointment_date" | "start_time" | "end_time">[] | null) ?? [],
      );
      setBusyState("ready");
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedDate, step, busyRefresh]);

  const slots = useMemo<TimeSlot[]>(() => {
    if (!selectedService || !settings || !timeZone) return [];
    return buildAvailableSlots({
      date: selectedDate,
      serviceDurationMinutes: selectedService.duration_minutes,
      slotIntervalMinutes: settings.slot_interval_minutes,
      bookingNoticeHours: settings.booking_notice_hours,
      businessHours,
      blockedDates,
      appointments,
      now: businessNow(timeZone),
    });
  }, [
    selectedService,
    settings,
    timeZone,
    selectedDate,
    businessHours,
    blockedDates,
    appointments,
  ]);

  const upcomingDays = useMemo(() => {
    const today = businessToday(timeZone ?? DEFAULT_TIME_ZONE);
    return Array.from({ length: 14 }).map((_, i) => addDays(today, i));
  }, [timeZone]);

  // Shown instead of the time slots when they can't be trusted.
  const slotsNotice = !timeZone ? (
    <BookingNotice
      title={
        settings?.time_zone === undefined
          ? DATABASE_UPDATE_TITLE
          : "Online booking isn't set up yet."
      }
      detail={
        settings?.time_zone === undefined
          ? DATABASE_UPDATE_DETAIL
          : "Site owner: choose your business time zone in the dashboard Settings."
      }
    />
  ) : busyState === "missing" ? (
    <BookingNotice
      title={DATABASE_UPDATE_TITLE}
      detail={DATABASE_UPDATE_DETAIL}
    />
  ) : busyState === "error" ? (
    <BookingNotice
      title="We couldn't load the available times. Please try again."
      onRetry={() => setBusyRefresh((n) => n + 1)}
    />
  ) : busyState === "loading" ? (
    <div className="flex h-32 items-center justify-center text-cream-100/60">
      <InlineSpinner /> <span className="ml-3">Loading…</span>
    </div>
  ) : null;

  function isDateBlocked(d: Date) {
    const ds = toDateString(d);
    if (blockedDates.some((b) => b.blocked_date === ds)) return true;
    const day = businessHours.find((h) => h.weekday === d.getDay());
    return !day?.is_open;
  }

  function next() {
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    requestAnimationFrame(() => {
      document
        .getElementById("booking")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  function back() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function submit() {
    if (!selectedService || !selectedSlot) return;
    if (!form.full_name || !form.email || !form.phone) {
      toast.error("Please complete all required fields.");
      return;
    }
    setSubmitting(true);
    if (!isSupabaseConfigured) {
      // Demo mode — simulate the confirmation without writing to Supabase.
      await new Promise((r) => setTimeout(r, 600));
      const fake: Appointment = {
        id: `demo-${Date.now()}`,
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service_id: selectedService.id,
        appointment_date: toDateString(selectedSlot.start),
        start_time: toTimeString(selectedSlot.start),
        end_time: toTimeString(selectedSlot.end),
        notes: form.notes.trim() || null,
        status: "pending",
        created_at: new Date().toISOString(),
      };
      setSubmitting(false);
      setConfirmedAppointment(fake);
      setStep(3);
      toast.success(
        "Reservation received (demo)",
        "Connect Supabase to persist real bookings.",
      );
      return;
    }
    const payload = {
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      service_id: selectedService.id,
      appointment_date: toDateString(selectedSlot.start),
      start_time: toTimeString(selectedSlot.start),
      end_time: toTimeString(selectedSlot.end),
      notes: form.notes.trim() || null,
      status: "pending" as const,
    };
    // Insert only: visitors cannot read bookings back (customer data stays
    // private), so the confirmation is built from the form data below.
    const { error } = await supabase.from("appointments").insert(payload);
    setSubmitting(false);
    if (error) {
      if (error.code === "23P01") {
        // Someone took this time a moment ago: refresh busy times and send
        // the visitor back to time selection. Their details stay filled in.
        toast.error(
          "Booking failed",
          error.message || "That time was just booked. Please choose another time.",
        );
        setSelectedSlot(null);
        setBusyRefresh((n) => n + 1);
        setStep(1);
        return;
      }
      toast.error("Booking failed", error.message || "Please try again.");
      return;
    }
    setConfirmedAppointment({
      ...payload,
      id: `request-${Date.now()}`,
      created_at: new Date().toISOString(),
    });
    setStep(3);
    toast.success("Reservation received", "We'll confirm by email shortly.");
  }

  function reset() {
    setStep(0);
    setSelectedService(null);
    setSelectedSlot(null);
    setForm({ full_name: "", email: "", phone: "", notes: "" });
    setConfirmedAppointment(null);
  }

  return (
    <section
      id="booking"
      className="relative overflow-hidden py-24 md:py-32"
    >
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-20"
        style={{
          backgroundImage: `linear-gradient(to left, rgba(10,9,8,0), rgba(10,9,8,1) 70%), url(${IMAGES.bookingAccent})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <div className="container-px relative mx-auto max-w-6xl">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="eyebrow">Reserve Your Chair</span>
            <h2 className="mt-4 font-display text-4xl text-cream-50 md:text-6xl">
              Book in three calm steps.
            </h2>
            <p className="mt-3 max-w-md text-cream-100/65">
              Pick your service, choose a time that fits your week, and leave
              the rest to us.
            </p>
          </div>
          <Stepper step={step} />
        </div>

        <div className="mt-12 card-elevated overflow-hidden">
          <div className="grid gap-0 md:grid-cols-[1fr_minmax(280px,360px)]">
            <div className="p-7 md:p-10">
              {loadingMeta ? (
                <div className="flex h-72 items-center justify-center text-cream-100/60">
                  <InlineSpinner /> <span className="ml-3">Loading…</span>
                </div>
              ) : metaError === "missing" ? (
                <BookingNotice
                  title="Online booking isn't set up yet."
                  detail="Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor."
                />
              ) : metaError ? (
                <BookingNotice
                  title="We couldn't load the available times. Please try again."
                  onRetry={() => setMetaReload((n) => n + 1)}
                />
              ) : step === 0 ? (
                <ServiceStep
                  services={services}
                  selected={selectedService}
                  onSelect={(s) => {
                    setSelectedService(s);
                    setSelectedSlot(null);
                  }}
                />
              ) : step === 1 ? (
                <DateTimeStep
                  upcomingDays={upcomingDays}
                  isBlocked={isDateBlocked}
                  selectedDate={selectedDate}
                  onSelectDate={(d) => {
                    setSelectedDate(d);
                    setSelectedSlot(null);
                  }}
                  slots={slots}
                  slotsNotice={slotsNotice}
                  selectedSlot={selectedSlot}
                  onSelectSlot={setSelectedSlot}
                />
              ) : step === 2 ? (
                <DetailsStep form={form} setForm={setForm} />
              ) : confirmedAppointment ? (
                <ConfirmationStep
                  appointment={confirmedAppointment}
                  service={selectedService}
                  reset={reset}
                />
              ) : null}
            </div>

            <Summary
              service={selectedService}
              slot={selectedSlot}
              form={form}
              step={step}
              submitting={submitting}
              onBack={back}
              onNext={next}
              onSubmit={submit}
              canAdvance={
                (step === 0 && !!selectedService) ||
                (step === 1 && !!selectedSlot) ||
                (step === 2 && !!form.full_name && !!form.email && !!form.phone)
              }
              isLast={step === 3}
            />
          </div>
        </div>
      </div>
    </section>
  );
});

/* ---------------- Step 0: choose service ----------------- */
function ServiceStep({
  services,
  selected,
  onSelect,
}: {
  services: Service[];
  selected: Service | null;
  onSelect: (s: Service) => void;
}) {
  if (services.length === 0) {
    return (
      <p className="text-cream-100/60">
        No services are currently available. Please check back soon.
      </p>
    );
  }
  return (
    <div>
      <h3 className="font-display text-2xl text-cream-50">
        Choose your service
      </h3>
      <p className="mt-1 text-sm text-cream-100/55">
        Pick the experience you&apos;re booking. You can change this any time.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {services.map((s) => {
          const active = selected?.id === s.id;
          return (
            <button
              key={s.id}
              onClick={() => onSelect(s)}
              className={`group flex items-center gap-4 rounded-2xl border p-3 text-left transition-all ${
                active
                  ? "border-bronze-300 bg-bronze-500/10 shadow-glow"
                  : "border-cream-100/10 bg-white/[0.03] hover:border-cream-100/25"
              }`}
            >
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                <img
                  src={imageForService(s.name)}
                  alt={s.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg text-cream-50">{s.name}</p>
                <p className="mt-1 line-clamp-2 text-xs text-cream-100/60">
                  {s.description}
                </p>
                <div className="mt-2 flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-cream-100/55">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 size={11} />
                    {formatDuration(s.duration_minutes)}
                  </span>
                  <span className="text-bronze-200">{formatPrice(s.price)}</span>
                </div>
              </div>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                  active
                    ? "border-bronze-300 bg-bronze-300 text-ink-950"
                    : "border-cream-100/20 text-transparent"
                }`}
              >
                <Check size={12} strokeWidth={3} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Step 1: choose date and time ----------------- */
function DateTimeStep({
  upcomingDays,
  isBlocked,
  selectedDate,
  onSelectDate,
  slots,
  slotsNotice,
  selectedSlot,
  onSelectSlot,
}: {
  upcomingDays: Date[];
  isBlocked: (d: Date) => boolean;
  selectedDate: Date;
  onSelectDate: (d: Date) => void;
  slots: TimeSlot[];
  slotsNotice: React.ReactNode;
  selectedSlot: TimeSlot | null;
  onSelectSlot: (s: TimeSlot) => void;
}) {
  return (
    <div>
      <h3 className="font-display text-2xl text-cream-50">
        Pick a day & time
      </h3>
      <p className="mt-1 text-sm text-cream-100/55">
        Available chairs across the next two weeks.
      </p>

      <div className="mt-6 -mx-1 flex gap-2 overflow-x-auto pb-2 px-1">
        {upcomingDays.map((d) => {
          const blocked = isBlocked(d) || isBefore(d, upcomingDays[0]);
          const active = isSameDay(d, selectedDate);
          return (
            <button
              key={d.toISOString()}
              onClick={() => !blocked && onSelectDate(d)}
              disabled={blocked}
              className={`flex min-w-[68px] flex-col items-center rounded-2xl border px-3 py-3 transition ${
                active
                  ? "border-bronze-300 bg-bronze-500/15 text-cream-50 shadow-glow"
                  : blocked
                    ? "cursor-not-allowed border-cream-100/8 bg-white/[0.02] text-cream-100/30"
                    : "border-cream-100/12 bg-white/[0.03] text-cream-100/80 hover:border-cream-100/30 hover:text-cream-50"
              }`}
            >
              <span className="text-[10px] uppercase tracking-[0.22em]">
                {format(d, "EEE")}
              </span>
              <span className="mt-1 font-display text-2xl">
                {format(d, "d")}
              </span>
              <span className="text-[10px] text-cream-100/50">
                {format(d, "MMM")}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-cream-100/55">
        <Calendar size={12} className="text-bronze-300" />
        {format(selectedDate, "EEEE, MMMM d")}
      </div>

      <div className="mt-4">
        {slotsNotice ? (
          slotsNotice
        ) : slots.length === 0 ? (
          <div className="rounded-2xl border border-cream-100/10 bg-white/[0.03] p-8 text-center">
            <p className="font-display text-lg text-cream-50">
              No openings on this day.
            </p>
            <p className="mt-1 text-sm text-cream-100/55">
              Try another date — chairs open up quickly.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {slots.map((slot) => {
              const active =
                selectedSlot?.start.getTime() === slot.start.getTime();
              return (
                <button
                  key={slot.start.toISOString()}
                  onClick={() => onSelectSlot(slot)}
                  className={`rounded-xl border px-3 py-3 text-sm transition ${
                    active
                      ? "border-bronze-300 bg-bronze-500/15 text-cream-50 shadow-glow"
                      : "border-cream-100/10 bg-white/[0.03] text-cream-100/80 hover:border-cream-100/25 hover:text-cream-50"
                  }`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* An existing database created with an earlier version of the guide's SQL. */
const DATABASE_UPDATE_TITLE = "Online booking needs a database update.";
const DATABASE_UPDATE_DETAIL =
  'Site owner: this database was set up with an earlier version of the guide. Don\'t run the Full Setup SQL again — it can\'t update existing tables. See "Database setup is out of date" in the project README.';

/* Setup or loading problem, shown where the time slots would be. */
function BookingNotice({
  title,
  detail,
  onRetry,
}: {
  title: string;
  detail?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-2xl border border-cream-100/10 bg-white/[0.03] p-8 text-center">
      <p className="font-display text-lg text-cream-50">{title}</p>
      {detail ? (
        <p className="mt-1 text-sm text-cream-100/55">{detail}</p>
      ) : null}
      {onRetry ? (
        <button onClick={onRetry} className="btn btn-ghost mt-5">
          Try again
        </button>
      ) : null}
    </div>
  );
}

/* ---------------- Step 2: details ----------------- */
function DetailsStep({
  form,
  setForm,
}: {
  form: { full_name: string; email: string; phone: string; notes: string };
  setForm: (f: typeof form) => void;
}) {
  return (
    <div>
      <h3 className="font-display text-2xl text-cream-50">Your details</h3>
      <p className="mt-1 text-sm text-cream-100/55">
        We&apos;ll use these details to confirm your request.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="booking-name">Full name</label>
          <div className="relative">
            <User
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-100/40"
            />
            <input
              id="booking-name"
              className="input pl-9"
              placeholder="James Whitman"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="booking-email">Email</label>
          <div className="relative">
            <Mail
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-100/40"
            />
            <input
              id="booking-email"
              className="input pl-9"
              type="email"
              placeholder="james@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="booking-phone">Phone</label>
          <div className="relative">
            <Phone
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-100/40"
            />
            <input
              id="booking-phone"
              className="input pl-9"
              placeholder="(555) 010-2233"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="booking-notes">Notes (optional)</label>
          <textarea
            id="booking-notes"
            className="input min-h-[110px] resize-none"
            placeholder="Anything we should know about your hair, style, or preferences."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}

/* ---------------- Step 3: confirmation ----------------- */
function ConfirmationStep({
  appointment,
  service,
  reset,
}: {
  appointment: Appointment;
  service: Service | null;
  reset: () => void;
}) {
  return (
    <div className="text-center md:text-left">
      <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-bronze-300/40 bg-bronze-500/15 text-bronze-200 md:mx-0">
        <Check size={22} strokeWidth={2.4} />
      </div>
      <h3 className="mt-5 font-display text-3xl text-cream-50">
        Booking request received.
      </h3>
      <p className="mt-2 max-w-md text-cream-100/65 md:max-w-none">
        Your request is pending confirmation. We&apos;ll confirm by email at{" "}
        <span className="text-cream-50">{appointment.email}</span> shortly.
      </p>

      <div className="mt-7 grid gap-3 rounded-2xl border border-cream-100/12 bg-white/[0.03] p-5 text-left sm:grid-cols-2">
        <SummaryRow
          icon={<Scissors size={14} />}
          label="Service"
          value={service?.name ?? "—"}
        />
        <SummaryRow
          icon={<Calendar size={14} />}
          label="Date"
          value={format(
            parseDateKey(appointment.appointment_date),
            "EEE, MMM d, yyyy",
          )}
        />
        <SummaryRow
          icon={<Clock3 size={14} />}
          label="Time"
          value={`${appointment.start_time.slice(0, 5)} — ${appointment.end_time.slice(0, 5)}`}
        />
        <SummaryRow
          icon={<User size={14} />}
          label="Requested by"
          value={appointment.full_name}
        />
      </div>

      <div className="mt-7 flex flex-wrap gap-3">
        <button onClick={reset} className="btn btn-ghost">
          Book another visit
        </button>
        <a href="#top" className="btn btn-soft">
          Back to home
        </a>
      </div>
    </div>
  );
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-1 inline-flex h-7 w-7 items-center justify-center rounded-full border border-cream-100/12 bg-white/5 text-bronze-200">
        {icon}
      </span>
      <div>
        <p className="text-[10px] uppercase tracking-[0.28em] text-cream-100/50">
          {label}
        </p>
        <p className="mt-0.5 text-cream-50">{value}</p>
      </div>
    </div>
  );
}

/* ---------------- Stepper ----------------- */
function Stepper({ step }: { step: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.22em] text-cream-100/45">
      {STEPS.map((label, i) => {
        const active = i === step;
        const done = i < step;
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] ${
                active
                  ? "border-bronze-300 bg-bronze-300 text-ink-950"
                  : done
                    ? "border-bronze-300/60 text-bronze-200"
                    : "border-cream-100/15 text-cream-100/45"
              }`}
            >
              {done ? <Check size={11} strokeWidth={3} /> : i + 1}
            </span>
            <span className={active ? "text-cream-50" : ""}>{label}</span>
            {i < STEPS.length - 1 && (
              <span className="mx-1 hidden h-px w-6 bg-cream-100/15 sm:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------- Sticky summary ----------------- */
function Summary({
  service,
  slot,
  form,
  step,
  submitting,
  onBack,
  onNext,
  onSubmit,
  canAdvance,
  isLast,
}: {
  service: Service | null;
  slot: TimeSlot | null;
  form: { full_name: string; email: string; phone: string };
  step: number;
  submitting: boolean;
  onBack: () => void;
  onNext: () => void;
  onSubmit: () => void;
  canAdvance: boolean;
  isLast: boolean;
}) {
  return (
    <aside className="border-t border-cream-100/10 bg-ink-900/60 p-7 md:border-l md:border-t-0 md:p-8">
      <p className="text-[10px] uppercase tracking-[0.32em] text-bronze-200/80">
        Appointment Summary
      </p>
      <div className="mt-5 space-y-4">
        <Row label="Service" value={service?.name ?? "Choose a service"} />
        <Row
          label="Duration"
          value={service ? formatDuration(service.duration_minutes) : "—"}
        />
        <Row
          label="When"
          value={
            slot
              ? `${format(slot.start, "EEE, MMM d")} · ${slot.label}`
              : "Pick a time"
          }
        />
        <Row label="Booked under" value={form.full_name || "—"} />
        <div className="border-t border-cream-100/10 pt-4">
          <div className="flex items-end justify-between">
            <p className="text-[10px] uppercase tracking-[0.28em] text-cream-100/50">
              Total
            </p>
            <p className="font-display text-2xl text-cream-50">
              {service ? formatPrice(service.price) : "—"}
            </p>
          </div>
          <p className="mt-2 text-[11px] text-cream-100/50">
            Payment is taken in-shop after your service.
          </p>
        </div>
      </div>

      {!isLast && (
        <div className="mt-7 flex flex-col gap-2">
          {step === 2 ? (
            <button
              onClick={onSubmit}
              disabled={!canAdvance || submitting}
              className="btn btn-primary w-full"
            >
              {submitting ? <InlineSpinner /> : "Request booking"}
            </button>
          ) : (
            <button
              onClick={onNext}
              disabled={!canAdvance}
              className="btn btn-primary w-full"
            >
              Continue
              <ArrowRight size={14} />
            </button>
          )}
          {step > 0 && (
            <button onClick={onBack} className="btn btn-ghost w-full">
              <ArrowLeft size={14} />
              Back
            </button>
          )}
        </div>
      )}
    </aside>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-[10px] uppercase tracking-[0.28em] text-cream-100/50">
        {label}
      </p>
      <p className="truncate text-right text-sm text-cream-50">{value}</p>
    </div>
  );
}

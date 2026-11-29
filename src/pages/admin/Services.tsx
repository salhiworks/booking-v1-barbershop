import { useEffect, useState } from "react";
import { Pencil, Plus, Power, Scissors, Search } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Service } from "@/lib/types";
import { formatDuration, formatPrice } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/context/ToastContext";
import { FullScreenLoader, InlineSpinner } from "@/components/ui/Loader";

interface FormState {
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
}

const EMPTY: FormState = {
  name: "",
  description: "",
  duration_minutes: 30,
  price: 30,
  is_active: true,
};

export default function ServicesAdmin() {
  const toast = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Service | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("price", { ascending: true });
    if (error) toast.error("Failed to load services", error.message);
    setServices(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  function startCreate() {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  }

  function startEdit(s: Service) {
    setEditing(s);
    setForm({
      name: s.name,
      description: s.description ?? "",
      duration_minutes: s.duration_minutes,
      price: Number(s.price),
      is_active: s.is_active,
    });
    setOpen(true);
  }

  async function save() {
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (form.duration_minutes <= 0) {
      toast.error("Duration must be greater than 0");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      duration_minutes: form.duration_minutes,
      price: form.price,
      is_active: form.is_active,
    };
    if (editing) {
      const { error } = await supabase
        .from("services")
        .update(payload)
        .eq("id", editing.id);
      setSaving(false);
      if (error) return toast.error("Couldn't update service", error.message);
      toast.success("Service updated");
    } else {
      const { error } = await supabase.from("services").insert(payload);
      setSaving(false);
      if (error) return toast.error("Couldn't add service", error.message);
      toast.success("Service added");
    }
    setOpen(false);
    setEditing(null);
    setForm(EMPTY);
    void load();
  }

  async function toggleActive(s: Service) {
    const { error } = await supabase
      .from("services")
      .update({ is_active: !s.is_active })
      .eq("id", s.id);
    if (error) return toast.error("Couldn't update service", error.message);
    toast.success(
      `Service ${s.is_active ? "deactivated" : "activated"}`,
      s.is_active
        ? "Hidden from the public booking page."
        : "Now visible in the booking flow.",
    );
    void load();
  }

  if (loading) return <FullScreenLoader label="Loading services" />;

  const visible = services.filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      (s.description ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative max-w-xs">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-100/40"
          />
          <input
            className="input pl-9"
            placeholder="Search services"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button onClick={startCreate} className="btn btn-primary">
          <Plus size={14} /> New service
        </button>
      </div>

      <div className="card-elevated overflow-hidden">
        {visible.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Scissors
              size={20}
              className="mx-auto mb-3 text-cream-100/40"
            />
            <p className="font-display text-xl text-cream-50">
              No services yet
            </p>
            <p className="mt-1 text-sm text-cream-100/55">
              Add your first service to populate the booking page.
            </p>
            <button onClick={startCreate} className="btn btn-soft mt-5">
              <Plus size={14} /> Add a service
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-cream-100/8">
            {visible.map((s) => (
              <li
                key={s.id}
                className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_auto_auto] md:items-center md:px-6"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <p className="font-display text-lg text-cream-50">
                      {s.name}
                    </p>
                    <span
                      className={`badge ${
                        s.is_active
                          ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-200"
                          : "border-cream-100/15 bg-white/5 text-cream-100/55"
                      }`}
                    >
                      {s.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  {s.description ? (
                    <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-cream-100/60">
                      {s.description}
                    </p>
                  ) : null}
                  <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-cream-100/55">
                    <span>{formatDuration(s.duration_minutes)}</span>
                    <span className="text-bronze-200">
                      {formatPrice(Number(s.price))}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 md:justify-end">
                  <button
                    onClick={() => toggleActive(s)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs uppercase tracking-[0.18em] transition ${
                      s.is_active
                        ? "border-cream-100/12 bg-white/5 text-cream-100/70 hover:border-rose-300/40 hover:text-rose-200"
                        : "border-emerald-300/30 bg-emerald-400/10 text-emerald-200 hover:bg-emerald-400/15"
                    }`}
                  >
                    <Power size={12} />
                    {s.is_active ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    onClick={() => startEdit(s)}
                    className="inline-flex items-center gap-2 rounded-full border border-cream-100/12 bg-white/5 px-3.5 py-1.5 text-xs uppercase tracking-[0.18em] text-cream-100/80 transition hover:border-bronze-300/40 hover:text-cream-50"
                  >
                    <Pencil size={12} />
                    Edit
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit service" : "Add a service"}
        description={
          editing
            ? "Updates publish to the booking page instantly."
            : "New services appear in the booking flow once active."
        }
        footer={
          <>
            <button
              onClick={() => setOpen(false)}
              className="btn btn-ghost px-5 py-2"
            >
              Cancel
            </button>
            <button
              onClick={save}
              disabled={saving}
              className="btn btn-primary px-5 py-2"
            >
              {saving ? <InlineSpinner /> : editing ? "Save changes" : "Add service"}
            </button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="service-name">Name</label>
            <input
              id="service-name"
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Skin Fade"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="service-description">Description</label>
            <textarea
              id="service-description"
              className="input min-h-[100px] resize-none"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="What makes this service special?"
            />
          </div>
          <div>
            <label className="label" htmlFor="service-duration">Duration (minutes)</label>
            <input
              id="service-duration"
              type="number"
              min={5}
              step={5}
              className="input"
              value={form.duration_minutes}
              onChange={(e) =>
                setForm({
                  ...form,
                  duration_minutes: Number(e.target.value || 0),
                })
              }
            />
          </div>
          <div>
            <label className="label" htmlFor="service-price">Price (USD)</label>
            <input
              id="service-price"
              type="number"
              min={0}
              step={1}
              className="input"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: Number(e.target.value || 0) })
              }
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Visibility</label>
            <div className="flex items-center gap-3 rounded-xl border border-cream-100/10 bg-white/[0.03] px-4 py-3">
              <button
                onClick={() => setForm({ ...form, is_active: !form.is_active })}
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                  form.is_active ? "bg-bronze-400" : "bg-cream-100/15"
                }`}
                type="button"
                aria-label={form.is_active ? "Hide service" : "Show service"}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-cream-50 transition ${
                    form.is_active ? "left-5" : "left-0.5"
                  }`}
                />
              </button>
              <div>
                <p className="text-sm text-cream-50">
                  {form.is_active ? "Active" : "Hidden"}
                </p>
                <p className="text-xs text-cream-100/55">
                  {form.is_active
                    ? "Visible on the public booking page."
                    : "Not shown to clients — appointments referencing it are preserved."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

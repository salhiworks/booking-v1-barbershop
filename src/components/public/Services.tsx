import { useEffect, useState } from "react";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Service } from "@/lib/types";
import { formatPrice, formatDuration } from "@/lib/utils";
import { imageForService } from "@/lib/images";
import { DEMO_SERVICES } from "@/lib/demo";

interface ServicesProps {
  onSelectService?: (service: Service) => void;
}

export function Services({ onSelectService }: ServicesProps) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (!isSupabaseConfigured) {
      setServices(DEMO_SERVICES);
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("price", { ascending: true });
      if (cancelled) return;
      setServices(data ?? []);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      id="services"
      className="container-px relative mx-auto max-w-7xl py-24 md:py-32"
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <span className="eyebrow">The Menu</span>
          <h2 className="mt-4 font-display text-4xl leading-tight text-cream-50 md:text-6xl">
            A short, considered <br />
            list of what we do well.
          </h2>
        </div>
        <p className="max-w-md text-cream-100/65">
          No upsells, no shortcuts. Each service is shaped around the way you
          actually live, work, and carry yourself.
        </p>
      </div>

      <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="card h-[360px] animate-pulse bg-white/[0.02]"
            />
          ))
        ) : services.length === 0 ? (
          <EmptyState />
        ) : (
          services.map((service, idx) => (
            <ServiceCard
              key={service.id}
              service={service}
              featured={idx === 1}
              onSelect={onSelectService}
            />
          ))
        )}
      </div>
    </section>
  );
}

function ServiceCard({
  service,
  featured,
  onSelect,
}: {
  service: Service;
  featured?: boolean;
  onSelect?: (s: Service) => void;
}) {
  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-3xl border transition-all duration-500 hover:-translate-y-1 ${
        featured
          ? "border-bronze-400/30 bg-gradient-to-b from-bronze-500/8 to-ink-900/60"
          : "border-cream-100/10 bg-white/[0.025] hover:border-cream-100/20"
      }`}
    >
      <div className="relative h-52 overflow-hidden">
        <img
          src={imageForService(service.name)}
          alt={service.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/40 to-transparent" />
        <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full border border-cream-100/15 bg-ink-950/60 px-3 py-1 text-[11px] uppercase tracking-[0.24em] text-cream-100/80 backdrop-blur">
          <Clock3 size={11} />
          {formatDuration(service.duration_minutes)}
        </div>
        <div className="absolute right-4 top-4 rounded-full border border-bronze-400/40 bg-ink-950/70 px-3 py-1 font-display text-sm text-bronze-200 backdrop-blur">
          {formatPrice(service.price)}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="font-display text-2xl text-cream-50">{service.name}</h3>
        <p className="flex-1 text-sm leading-relaxed text-cream-100/65">
          {service.description ?? "A signature service tailored to you."}
        </p>
        <button
          onClick={() => onSelect?.(service)}
          className="mt-2 flex items-center justify-between rounded-full border border-cream-100/12 bg-white/5 px-5 py-3 text-sm text-cream-100 transition group-hover:border-bronze-300/40 group-hover:bg-bronze-500/15 group-hover:text-cream-50"
        >
          Reserve this service
          <ArrowUpRight
            size={16}
            className="transition-transform group-hover:rotate-45 text-bronze-300"
          />
        </button>
      </div>
    </article>
  );
}

function EmptyState() {
  return (
    <div className="col-span-full card-elevated p-12 text-center">
      <p className="font-display text-2xl text-cream-50">
        Our service menu is being polished
      </p>
      <p className="mt-2 text-cream-100/60">
        Check back shortly — fresh offerings are on the way.
      </p>
    </div>
  );
}

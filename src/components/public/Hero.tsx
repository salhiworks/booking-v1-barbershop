import { ArrowDownRight, Star, Scissors, Sparkles } from "lucide-react";
import { IMAGES } from "@/lib/images";
import { useSettings } from "@/hooks/useSettings";

export function Hero() {
  const { settings } = useSettings();
  return (
    <section
      id="top"
      className="relative overflow-hidden pt-32 pb-24 md:pt-40 md:pb-36"
    >
      {/* Background image */}
      <div className="absolute inset-0 -z-10">
        <img
          src={IMAGES.hero}
          alt="Barber shaping a precise haircut"
          className="h-full w-full object-cover object-[60%_30%] opacity-50"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/40 via-ink-950/70 to-ink-950" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/70 to-transparent" />
      </div>

      <div className="container-px relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <span className="eyebrow animate-fade-in">
            Neighborhood barbershop — Brooklyn, NY
          </span>

          <h1 className="mt-6 font-display text-5xl leading-[0.95] tracking-tightest text-cream-50 md:text-7xl lg:text-[5.6rem] animate-fade-up">
            A sharper kind <br className="hidden md:block" />
            of <span className="italic text-bronze-300">gentleman.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg text-cream-100/75 animate-fade-up [animation-delay:120ms]">
            Precision haircuts, traditional hot-towel shaves, and timeless
            grooming — engineered for men who care about how they show up.
            Reserve your chair at {settings.barbershop_name}.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4 animate-fade-up [animation-delay:200ms]">
            <a href="#booking" className="btn btn-primary">
              Book your cut
              <ArrowDownRight size={16} />
            </a>
            <a href="#services" className="btn btn-ghost">
              Browse services
            </a>
          </div>

          <div className="mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-cream-100/10 pt-8 animate-fade-up [animation-delay:280ms]">
            <Stat
              icon={<Star size={14} className="text-bronze-300" />}
              value="Online"
              label="Booking"
            />
            <Stat
              icon={<Scissors size={14} className="text-bronze-300" />}
              value="Cuts"
              label="Precision"
            />
            <Stat
              icon={<Sparkles size={14} className="text-bronze-300" />}
              value="Shaves"
              label="Hot towel"
            />
          </div>
        </div>

        {/* Floating image card */}
        <div className="relative hidden lg:col-span-5 lg:block">
          <div className="absolute -top-4 -right-4 hidden h-[420px] w-[320px] -rotate-3 rounded-3xl border border-bronze-400/20 bg-ink-900/40 lg:block" />
          <div className="relative ml-auto h-[460px] w-[340px] overflow-hidden rounded-3xl border border-cream-100/10 shadow-soft animate-fade-up [animation-delay:300ms]">
            <img
              src={IMAGES.heroSecondary}
              alt="Beard sculpt detail"
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-xs uppercase tracking-[0.32em] text-bronze-200/90">
                The Heritage Service
              </p>
              <p className="mt-1 font-display text-2xl text-cream-50">
                90 minutes. Cut, beard, hot towel shave.
              </p>
            </div>
          </div>
          <div className="absolute -bottom-6 left-2 hidden rounded-2xl border border-cream-100/10 bg-ink-900/90 px-5 py-4 backdrop-blur lg:block">
            <p className="text-[11px] uppercase tracking-[0.28em] text-cream-100/55">
              Open today
            </p>
            <p className="mt-1 font-display text-lg text-cream-50">
              9:00 AM — 8:00 PM
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-cream-100/55">
        {icon}
        {label}
      </div>
      <p className="mt-2 font-display text-3xl text-cream-50">{value}</p>
    </div>
  );
}

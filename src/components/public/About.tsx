import { Check } from "lucide-react";
import { IMAGES } from "@/lib/images";

const PILLARS = [
  {
    title: "Precision",
    body: "Every cut starts with a real conversation about your hair, your face, and your week ahead.",
  },
  {
    title: "Tradition",
    body: "Hot towels, straight razors, hand-finished blends — the rituals that turn a haircut into an experience.",
  },
  {
    title: "Atmosphere",
    body: "Warm wood, low light, and a record player in the corner. Built to be a 60-minute reset.",
  },
];

export function About() {
  return (
    <section
      id="about"
      className="relative overflow-hidden border-y border-cream-100/8 bg-ink-900/60 py-24 md:py-32"
    >
      <div className="container-px relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-12">
        <div className="relative lg:col-span-6">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-cream-100/10 shadow-soft">
            <img
              src={IMAGES.aboutPrimary}
              alt="Inside the Shears & Steel barbershop"
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent" />
          </div>

          <div className="absolute -right-6 bottom-10 hidden w-[58%] overflow-hidden rounded-[24px] border border-cream-100/12 shadow-soft md:block">
            <img
              src={IMAGES.aboutSecondary}
              alt="Master barber at work"
              className="h-72 w-full object-cover"
              loading="lazy"
            />
          </div>

          <div className="absolute -left-4 top-10 hidden flex-col gap-1 rounded-2xl border border-cream-100/12 bg-ink-950/85 p-5 backdrop-blur md:flex">
            <p className="text-[11px] uppercase tracking-[0.32em] text-bronze-200">
              Master Barber
            </p>
            <p className="font-display text-xl text-cream-50">Marcus Holloway</p>
            <p className="text-xs text-cream-100/55">14 years at the chair</p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <span className="eyebrow">The Craft</span>
          <h2 className="mt-4 font-display text-4xl leading-[1.05] text-cream-50 md:text-6xl">
            Old-world craftsmanship,{" "}
            <span className="italic text-bronze-300">modern</span> standards.
          </h2>
          <p className="mt-6 max-w-xl text-cream-100/70">
            We&apos;re a nine-chair barbershop tucked between the print shop and
            the espresso bar on Oak Street. Our barbers train under the same
            roof for two years before they ever pick up shears for a paying
            client. The result is a room of master craftsmen, each working with
            the same standard.
          </p>

          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {PILLARS.map((p) => (
              <div
                key={p.title}
                className="card p-5 transition hover:border-bronze-300/30 hover:bg-white/[0.05]"
              >
                <div className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full border border-bronze-300/30 bg-bronze-500/10 text-bronze-200">
                  <Check size={14} />
                </div>
                <p className="font-display text-lg text-cream-50">{p.title}</p>
                <p className="mt-1 text-sm text-cream-100/65">{p.body}</p>
              </div>
            ))}
          </div>

          <blockquote className="mt-10 border-l-2 border-bronze-400 pl-6">
            <p className="font-display text-2xl italic leading-snug text-cream-100">
              &ldquo;A great haircut should look better the more you live in
              it.&rdquo;
            </p>
            <footer className="mt-3 text-xs uppercase tracking-[0.28em] text-cream-100/50">
              — House Philosophy
            </footer>
          </blockquote>
        </div>
      </div>
    </section>
  );
}

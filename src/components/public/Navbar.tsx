import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Phone } from "lucide-react";
import { BrandMark, Wordmark } from "@/components/ui/Brand";
import { useSettings } from "@/hooks/useSettings";

const LINKS = [
  { href: "#services", label: "Services" },
  { href: "#about", label: "Craft" },
  { href: "#booking", label: "Booking" },
  { href: "#visit", label: "Visit" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { settings } = useSettings();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? "border-b border-cream-100/10 bg-ink-950/80 backdrop-blur-xl"
          : "border-b border-transparent"
      }`}
    >
      <div className="container-px mx-auto flex h-20 max-w-7xl items-center justify-between">
        <a href="#top" className="group flex items-center gap-3">
          <BrandMark size={38} />
          <Wordmark name={settings.barbershop_name} />
        </a>

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="relative px-4 py-2 text-sm text-cream-100/70 transition hover:text-cream-50"
            >
              <span>{l.label}</span>
              <span className="absolute inset-x-4 -bottom-px h-px scale-x-0 bg-bronze-300 transition-transform group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {settings.barbershop_phone ? (
            <a
              href={`tel:${settings.barbershop_phone}`}
              className="hidden items-center gap-2 text-sm text-cream-100/70 transition hover:text-cream-50 lg:inline-flex"
            >
              <Phone size={14} />
              {settings.barbershop_phone}
            </a>
          ) : null}
          <a href="#booking" className="hidden btn btn-primary md:inline-flex">
            Book your cut
          </a>
          <button
            className="md:hidden rounded-full border border-cream-100/15 bg-white/5 p-2 text-cream-100"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-ink-950/80 backdrop-blur"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-[82%] max-w-sm border-l border-cream-100/10 bg-ink-900 p-6 animate-fade-up">
            <div className="flex items-center justify-between">
              <Wordmark name={settings.barbershop_name} />
              <button
                onClick={() => setOpen(false)}
                className="rounded-full border border-cream-100/15 bg-white/5 p-2 text-cream-100"
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>
            <nav className="mt-10 flex flex-col gap-1">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 font-display text-2xl text-cream-100 hover:bg-white/5"
                >
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="mt-8 space-y-3">
              <a
                href="#booking"
                onClick={() => setOpen(false)}
                className="btn btn-primary w-full"
              >
                Reserve your chair
              </a>
              <Link
                to="/admin/login"
                className="btn btn-ghost w-full"
                onClick={() => setOpen(false)}
              >
                Staff sign in
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

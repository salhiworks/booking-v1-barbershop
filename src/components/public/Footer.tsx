import { Link } from "react-router-dom";
import { Instagram, Mail, MapPin, Phone, Clock3 } from "lucide-react";
import { BrandMark, Wordmark } from "@/components/ui/Brand";
import { useSettings } from "@/hooks/useSettings";

// Social profiles: fill in a real URL to show the link (entries without one stay hidden).
const SOCIAL_LINKS = [{ label: "@shearsandsteel", href: "", icon: Instagram }];

export function Footer() {
  const { settings } = useSettings();

  return (
    <footer
      id="visit"
      className="relative overflow-hidden border-t border-cream-100/10 bg-ink-950 pt-20 pb-10"
    >
      <div
        className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-bronze-400/40 to-transparent"
        aria-hidden
      />

      <div className="container-px mx-auto grid max-w-7xl gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3">
            <BrandMark size={42} />
            <Wordmark name={settings.barbershop_name} className="text-lg" />
          </div>
          <p className="mt-5 max-w-md text-cream-100/65">
            A modern barbershop built around the small details — the kind that
            make a good cut a great one. Walk-ins welcome when chairs are open.
          </p>
          <a href="#booking" className="btn btn-primary mt-7">
            Reserve your chair
          </a>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-bronze-200/80">
              Visit
            </p>
            <ul className="mt-4 space-y-3 text-sm text-cream-100/75">
              {settings.barbershop_address ? (
                <li className="flex gap-3">
                  <MapPin
                    size={14}
                    className="mt-1 shrink-0 text-bronze-300"
                  />
                  <span>{settings.barbershop_address}</span>
                </li>
              ) : null}
              {settings.barbershop_phone ? (
                <li className="flex gap-3">
                  <Phone size={14} className="mt-1 shrink-0 text-bronze-300" />
                  <a
                    href={`tel:${settings.barbershop_phone}`}
                    className="hover:text-cream-50"
                  >
                    {settings.barbershop_phone}
                  </a>
                </li>
              ) : null}
              {settings.barbershop_email ? (
                <li className="flex gap-3">
                  <Mail size={14} className="mt-1 shrink-0 text-bronze-300" />
                  <a
                    href={`mailto:${settings.barbershop_email}`}
                    className="hover:text-cream-50"
                  >
                    {settings.barbershop_email}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-bronze-200/80">
              Hours
            </p>
            <ul className="mt-4 space-y-2 text-sm text-cream-100/75">
              <li className="flex justify-between gap-4">
                <span>Monday – Wednesday</span>
                <span className="text-cream-100/55">9 AM – 7 PM</span>
              </li>
              <li className="flex justify-between gap-4">
                <span>Thursday – Saturday</span>
                <span className="text-cream-100/55">9 AM – 8 PM</span>
              </li>
              <li className="flex justify-between gap-4">
                <span>Sunday</span>
                <span className="text-cream-100/55">Closed</span>
              </li>
              <li className="mt-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-cream-100/45">
                <Clock3 size={11} />
                Edit live from the dashboard
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-bronze-200/80">
              Follow
            </p>
            <ul className="mt-4 space-y-3 text-sm text-cream-100/75">
              {SOCIAL_LINKS.filter((s) => s.href).map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="inline-flex items-center gap-2 hover:text-cream-50"
                  >
                    <Icon size={14} className="text-bronze-300" />
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-2 text-cream-100/55 transition hover:text-cream-50"
                >
                  Staff sign in
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="container-px mx-auto mt-16 max-w-7xl border-t border-cream-100/10 pt-6">
        <div className="flex flex-col items-center justify-between gap-3 text-[11px] uppercase tracking-[0.24em] text-cream-100/35 md:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.barbershop_name}. All rights
            reserved.
          </p>
          <p>Crafted in Brooklyn · Designed for the chair</p>
        </div>
      </div>
    </footer>
  );
}

import { useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Scissors,
  Clock,
  CalendarOff,
  Settings as SettingsIcon,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/hooks/useSettings";
import { BrandMark, Wordmark } from "@/components/ui/Brand";

const NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  { to: "/admin/services", label: "Services", icon: Scissors },
  { to: "/admin/hours", label: "Business Hours", icon: Clock },
  { to: "/admin/blocked", label: "Blocked Dates", icon: CalendarOff },
  { to: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

export function AdminLayout() {
  const auth = useAuth();
  const { settings } = useSettings();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const current = NAV.find((n) =>
    n.end ? location.pathname === n.to : location.pathname.startsWith(n.to),
  );

  return (
    <div className="relative min-h-screen bg-ink-950">
      {/* Top bar (mobile) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-cream-100/8 bg-ink-950/85 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <BrandMark size={32} />
          <Wordmark name={settings.barbershop_name} className="text-sm" />
        </div>
        <button
          className="rounded-full border border-cream-100/15 bg-white/5 p-2"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={16} />
        </button>
      </header>

      <div className="flex">
        <Sidebar
          settings={settings}
          onSignOut={() => auth.signOut()}
          email={auth.user?.email ?? ""}
          mobileOpen={open}
          onCloseMobile={() => setOpen(false)}
        />

        <main className="min-h-screen flex-1 lg:pl-72">
          <div className="mx-auto max-w-7xl px-5 py-6 md:px-10 md:py-10">
            <PageHeader
              title={current?.label ?? "Dashboard"}
              kicker="Shears & Steel · Admin"
            />
            <div className="mt-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function Sidebar({
  settings,
  onSignOut,
  email,
  mobileOpen,
  onCloseMobile,
}: {
  settings: { barbershop_name: string };
  onSignOut: () => void;
  email: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  return (
    <>
      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink-950/70 backdrop-blur lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col border-r border-cream-100/8 bg-ink-900/80 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-cream-100/8 px-5 py-5">
          <Link to="/admin" className="flex items-center gap-3">
            <BrandMark size={36} />
            <div className="leading-tight">
              <Wordmark
                name={settings.barbershop_name}
                className="text-[0.95rem]"
              />
              <p className="text-[10px] uppercase tracking-[0.32em] text-cream-100/40">
                Studio Console
              </p>
            </div>
          </Link>
          <button
            className="rounded-full border border-cream-100/15 bg-white/5 p-1.5 lg:hidden"
            onClick={onCloseMobile}
            aria-label="Close menu"
          >
            <X size={14} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-[10px] uppercase tracking-[0.32em] text-cream-100/35">
            Workspace
          </p>
          <ul className="space-y-0.5">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                      isActive
                        ? "bg-bronze-500/12 text-cream-50 shadow-[inset_0_0_0_1px_rgba(184,134,78,0.25)]"
                        : "text-cream-100/65 hover:bg-white/5 hover:text-cream-50"
                    }`
                  }
                >
                  <Icon
                    size={16}
                    className="text-bronze-300 transition group-hover:scale-105"
                  />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>

          <p className="mt-8 px-3 pb-2 text-[10px] uppercase tracking-[0.32em] text-cream-100/35">
            Shortcuts
          </p>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-cream-100/65 transition hover:bg-white/5 hover:text-cream-50"
          >
            <ExternalLink size={16} className="text-bronze-300" />
            View public site
          </a>
        </nav>

        <div className="border-t border-cream-100/8 p-4">
          <div className="rounded-xl border border-cream-100/10 bg-white/[0.04] p-3">
            <p className="text-[10px] uppercase tracking-[0.24em] text-cream-100/45">
              Signed in as
            </p>
            <p className="mt-1 truncate text-sm text-cream-50" title={email}>
              {email || "—"}
            </p>
            <button
              onClick={onSignOut}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-cream-100/12 bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.18em] text-cream-100/75 transition hover:bg-white/10 hover:text-cream-50"
            >
              <LogOut size={12} />
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export function PageHeader({
  title,
  kicker,
  actions,
  description,
}: {
  title: string;
  kicker?: string;
  actions?: ReactNode;
  description?: string;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {kicker ? (
          <p className="text-[10px] uppercase tracking-[0.32em] text-bronze-200/80">
            {kicker}
          </p>
        ) : null}
        <h1 className="mt-1 font-display text-3xl text-cream-50 md:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm text-cream-100/55">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

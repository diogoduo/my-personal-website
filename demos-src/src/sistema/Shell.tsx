import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router";
import { Menu, X, type LucideIcon } from "lucide-react";
import "@fontsource-variable/figtree";
import DemoBar from "../shared/DemoBar";
import { useThemeColor } from "../shared/hooks";
import { Avatar, Toaster, cx } from "./ui";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: number;
}

interface ShellProps {
  brand: string;
  brandShort: string;
  /** cores do sistema */
  accent: string;
  accentStrong: string;
  accentSoft: string;
  nav: NavItem[];
  user: { name: string; role: string };
  onReset: () => void;
  children: ReactNode;
}

// Estrutura dos sistemas: menu lateral no computador, menu que abre
// por cima no celular, e a faixa de demonstração no topo.
export default function Shell({ brand, brandShort, accent, accentStrong, accentSoft, nav, user, onReset, children }: ShellProps) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useThemeColor(accent);

  useEffect(() => setOpen(false), [pathname]);

  const style = {
    "--accent": accent,
    "--accent-strong": accentStrong,
    "--accent-soft": accentSoft,
    "--accent-ink": "#ffffff",
    "--ink": "#1d2430",
    "--muted": "#5b6574",
    "--bg": "#f5f6f8",
    "--line": "#e3e6eb",
    "--focus": accent,
    fontFamily: "'Figtree Variable', system-ui, sans-serif",
  } as React.CSSProperties;

  const links = (
    <nav aria-label="Menu do sistema" className="flex flex-col gap-0.5">
      {nav.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cx(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium",
              isActive ? "bg-(--accent-soft) text-(--accent-strong)" : "text-(--ink)/75 hover:bg-(--bg) hover:text-(--ink)",
            )
          }
        >
          <item.icon className="size-5 shrink-0" aria-hidden="true" />
          <span className="flex-1">{item.label}</span>
          {!!item.badge && (
            <span className="tabular rounded-full bg-(--accent) px-2 py-0.5 text-xs font-semibold text-white">{item.badge}</span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  const brandBlock = (
    <div className="flex items-center gap-3 px-2">
      <span className="grid size-9 place-items-center rounded-lg bg-(--accent) text-sm font-bold text-white" aria-hidden="true">
        {brandShort}
      </span>
      <span className="leading-tight font-bold">{brand}</span>
    </div>
  );

  const userBlock = (
    <div className="flex items-center gap-3 border-t border-(--line) px-2 pt-4">
      <Avatar name={user.name} size="sm" />
      <div className="min-w-0 text-sm leading-tight">
        <p className="truncate font-semibold">{user.name}</p>
        <p className="truncate text-(--muted)">{user.role}</p>
      </div>
    </div>
  );

  return (
    <div style={style} className="min-h-dvh bg-(--bg) text-(--ink) print:bg-white">
      {/* Na impressão (ex.: OS para o cliente assinar) só o conteúdo aparece */}
      <div className="print:hidden">
        <DemoBar onReset={onReset} />
      </div>

      {/* Barra do celular */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-(--line) bg-white px-4 py-2.5 lg:hidden print:hidden">
        {brandBlock}
        <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-lg hover:bg-(--bg)" aria-label="Abrir menu" aria-expanded={open}>
          <Menu className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="lg:grid lg:grid-cols-[16rem_1fr] print:block">
        {/* altura da tela menos a faixa de demonstração, para o usuário no pé não sumir */}
        <aside className="sticky top-0 hidden h-[calc(100dvh-2.25rem)] flex-col gap-6 border-r border-(--line) bg-white px-3 py-5 lg:flex print:hidden">
          {brandBlock}
          <div className="flex-1 overflow-y-auto">{links}</div>
          {userBlock}
        </aside>

        <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>

      {open && (
        <div className="fixed inset-0 z-[90] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="anim-fade absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="anim-slide-left absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col gap-6 bg-white px-3 py-4">
            <div className="flex items-center justify-between">
              {brandBlock}
              <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-lg hover:bg-(--bg)" aria-label="Fechar menu" autoFocus>
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{links}</div>
            {userBlock}
          </div>
        </div>
      )}

      <Toaster />
    </div>
  );
}

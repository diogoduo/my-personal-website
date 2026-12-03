import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router";
import { Menu, X, type LucideIcon } from "lucide-react";
import "@fontsource-variable/figtree";
import DemoBar from "../shared/DemoBar";
import { useThemeColor } from "../shared/hooks";
import { themeStyle, type ShellTheme } from "./theme";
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
  /** ícone no lugar das iniciais da marca */
  brandIcon?: ReactNode;
  /** linha embaixo do nome ("Clínica odontológica") */
  tagline?: string;
  theme: ShellTheme;
  /** desenho de fundo do menu lateral (folhas, brilho...) */
  sidebarArt?: ReactNode;
  nav: NavItem[];
  user: { name: string; role: string };
  onReset: () => void;
  children: ReactNode;
}

// Estrutura dos sistemas: menu lateral no computador, menu que abre
// por cima no celular, e a faixa de demonstração no topo. As cores e
// a fonte vêm do tema de cada sistema (ver theme.ts).
export default function Shell({ brand, brandShort, brandIcon, tagline, theme, sidebarArt, nav, user, onReset, children }: ShellProps) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useThemeColor(theme.sidebar.background.startsWith("#") ? theme.sidebar.background : theme.accent);

  useEffect(() => setOpen(false), [pathname]);

  const links = (
    <nav aria-label="Menu do sistema" className="relative flex flex-col gap-1">
      {nav.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cx(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors",
              isActive
                ? "bg-(--side-active-bg) text-(--side-active-ink) shadow-sm"
                : "text-(--side-ink)/80 hover:bg-(--side-hover) hover:text-(--side-ink)",
            )
          }
        >
          <item.icon className="size-5 shrink-0" aria-hidden="true" />
          <span className="flex-1">{item.label}</span>
          {!!item.badge && (
            <span className="tabular rounded-full bg-(--brand-bg) px-2 py-0.5 text-xs font-semibold text-(--brand-ink)">{item.badge}</span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  const brandBlock = (
    <div className="relative flex items-center gap-3 px-2">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-(--brand-bg) text-sm font-bold text-(--brand-ink)" aria-hidden="true">
        {brandIcon ?? brandShort}
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block font-bold">{brand}</span>
        {tagline && <span className="block text-xs text-(--side-muted)">{tagline}</span>}
      </span>
    </div>
  );

  const userBlock = (
    <div className="relative flex items-center gap-3 border-t border-(--side-line) px-2 pt-4">
      <Avatar name={user.name} size="sm" />
      <div className="min-w-0 text-sm leading-tight">
        <p className="truncate font-semibold">{user.name}</p>
        <p className="truncate text-(--side-muted)">{user.role}</p>
      </div>
    </div>
  );

  return (
    <div style={themeStyle(theme)} className="min-h-dvh bg-(--bg) text-(--ink) print:bg-white">
      {/* Na impressão (ex.: OS para o cliente assinar) só o conteúdo aparece */}
      <div className="print:hidden">
        <DemoBar onReset={onReset} />
      </div>

      {/* Barra do celular */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-(--side-line) px-4 py-2.5 text-(--side-ink) lg:hidden print:hidden" style={{ background: theme.sidebar.background }}>
        {brandBlock}
        <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-lg hover:bg-(--side-hover)" aria-label="Abrir menu" aria-expanded={open}>
          <Menu className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="lg:grid lg:grid-cols-[16.5rem_1fr] print:block">
        {/* altura da tela menos a faixa de demonstração, para o usuário no pé não sumir */}
        <aside
          className="sticky top-0 hidden h-[calc(100dvh-2.25rem)] flex-col gap-7 overflow-hidden border-r border-(--side-line) px-3 py-5 text-(--side-ink) lg:flex print:hidden"
          style={{ background: theme.sidebar.background }}
        >
          {sidebarArt && <div className="pointer-events-none absolute inset-0" aria-hidden="true">{sidebarArt}</div>}
          {brandBlock}
          <div className="relative flex-1 overflow-y-auto">{links}</div>
          {userBlock}
        </aside>

        <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>

      {open && (
        <div className="fixed inset-0 z-[90] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="anim-fade absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="anim-slide-left absolute inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col gap-6 overflow-hidden px-3 py-4 text-(--side-ink)" style={{ background: theme.sidebar.background }}>
            {sidebarArt && <div className="pointer-events-none absolute inset-0" aria-hidden="true">{sidebarArt}</div>}
            <div className="relative flex items-center justify-between">
              {brandBlock}
              <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-lg hover:bg-(--side-hover)" aria-label="Fechar menu" autoFocus>
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="relative flex-1 overflow-y-auto">{links}</div>
            {userBlock}
          </div>
        </div>
      )}

      <Toaster />
    </div>
  );
}

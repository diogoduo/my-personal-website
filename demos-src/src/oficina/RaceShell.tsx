import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";
import { Plus } from "lucide-react";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow/700.css";
import "@fontsource/barlow-condensed/700-italic.css";
import "@fontsource/barlow-condensed/800-italic.css";
import DemoBar from "../shared/DemoBar";
import { useThemeColor } from "../shared/hooks";
import type { NavItem } from "../sistema/Shell";
import { themeStyle, type ShellTheme } from "../sistema/theme";
import { Toaster, cx } from "../sistema/ui";
import { Checkered, RACE } from "./race";

// Tema escuro de "pit stop": asfalto, vermelho de corrida e amarelo
export const RACE_THEME: ShellTheme = {
  accent: RACE.red,
  accentStrong: "#ff4a50",
  accentSoft: "rgba(227, 36, 43, 0.16)",
  ink: "#eef1f5",
  muted: "#8f98a8",
  bg: RACE.asphalt,
  line: "#2a303b",
  card: "#171b22",
  radius: "0.9rem",
  font: "'Barlow', system-ui, sans-serif",
  sidebar: {
    background: "#0a0b0e",
    ink: "#eef1f5",
    muted: "#8f98a8",
    line: "#2a303b",
    activeBg: RACE.red,
    activeInk: "#ffffff",
    hoverBg: "rgba(255,255,255,0.06)",
    brandBg: RACE.red,
    brandInk: "#ffffff",
  },
};

/** Títulos em itálico condensado, como numeração de carro de corrida */
export const raceDisplay = "font-['Barlow_Condensed'] italic font-extrabold uppercase tracking-tight";

interface RaceShellProps {
  brand: string;
  base: string;
  nav: NavItem[];
  user: { name: string; role: string };
  onReset: () => void;
  children: ReactNode;
}

// Estrutura da oficina mecânica: barra no topo (no lugar do menu
// lateral dos outros sistemas), faixa quadriculada e conteúdo largo.
export default function RaceShell({ brand, base, nav, user, onReset, children }: RaceShellProps) {
  useThemeColor("#0a0b0e");
  const [first, ...rest] = brand.split(" ");

  const navLinks = (className: string) =>
    nav.map((item) => (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        className={({ isActive }) =>
          cx(
            "group relative inline-flex shrink-0 -skew-x-12 items-center rounded-md px-3.5 py-2 text-sm font-semibold transition-colors",
            isActive ? "bg-(--accent) text-white shadow-[0_0_18px_rgba(227,36,43,0.45)]" : "text-white/70 hover:bg-white/8 hover:text-white",
            className,
          )
        }
      >
        <span className="inline-flex skew-x-12 items-center gap-2">
          <item.icon className="size-4" aria-hidden="true" />
          {item.label}
          {!!item.badge && <span className="tabular rounded-sm bg-[#ffc21a] px-1.5 text-xs font-bold text-black">{item.badge}</span>}
        </span>
      </NavLink>
    ));

  return (
    <div style={themeStyle(RACE_THEME)} className="theme-race min-h-dvh bg-(--bg) text-(--ink) print:bg-white">
      <div className="print:hidden">
        <DemoBar onReset={onReset} />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0b0e]/95 backdrop-blur print:hidden">
        <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-6 px-4 lg:px-8">
          <Link to={base} className="flex shrink-0 items-center gap-2.5" aria-label={`${brand}, painel`}>
            <span className="grid h-9 w-11 -skew-x-12 place-items-center rounded-md bg-(--accent) shadow-[0_0_20px_rgba(227,36,43,0.5)]" aria-hidden="true">
              <span className={cx(raceDisplay, "skew-x-12 text-xl text-white")}>{first[0]}</span>
            </span>
            <span className="leading-none">
              <span className={cx(raceDisplay, "block text-[1.35rem] text-white")}>{first}</span>
              <span className="block text-[10px] font-semibold tracking-[0.32em] text-[#ffc21a] uppercase">{rest.join(" ")}</span>
            </span>
          </Link>

          <nav aria-label="Menu do sistema" className="hidden items-center gap-1 lg:flex">
            {navLinks("")}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <Link to={`${base}/os/nova`} className="hidden -skew-x-12 items-center rounded-md bg-[#ffc21a] px-4 py-2 text-sm font-bold text-black hover:bg-[#ffd24d] sm:inline-flex">
              <span className="inline-flex skew-x-12 items-center gap-1.5"><Plus className="size-4" aria-hidden="true" />Nova OS</span>
            </Link>
            <div className="hidden text-right text-xs leading-tight md:block">
              <p className="font-semibold text-white">{user.name}</p>
              <p className="text-white/50">{user.role}</p>
            </div>
          </div>
        </div>

        {/* Menu do celular: rola para o lado */}
        <nav aria-label="Menu do sistema" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2.5 lg:hidden">
          {navLinks("")}
        </nav>

        <Checkered className="h-2 w-full opacity-90" size={4} />
      </header>

      <main className="mx-auto min-w-0 max-w-[90rem] px-4 py-6 lg:px-8 lg:py-8">{children}</main>

      <Toaster />
    </div>
  );
}

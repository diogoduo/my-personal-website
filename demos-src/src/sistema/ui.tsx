import { forwardRef, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Search, X } from "lucide-react";
import { initials } from "../shared/format";

// Peças de interface comuns aos três sistemas (odonto, vet, oficina).
// As cores vêm das variáveis do tema de cada sistema (--accent etc.).

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export const buttonClass = (variant: ButtonVariant = "primary", size: "sm" | "md" = "md") =>
  cx(
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2.5 text-[15px]",
    variant === "primary" && "bg-(--accent) text-(--accent-ink) hover:bg-(--accent-strong)",
    variant === "secondary" && "border border-(--line) bg-(--card) text-(--ink) hover:bg-(--bg)",
    variant === "ghost" && "text-(--ink)/75 hover:bg-(--bg) hover:text-(--ink)",
    variant === "danger" && "border border-red-200 bg-(--card) text-red-700 hover:bg-red-50",
  );

export const Button = forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: "sm" | "md" }
>(function Button({ variant = "primary", size = "md", className = "", type = "button", ...props }, ref) {
  return <button ref={ref} type={type} className={cx(buttonClass(variant, size), className)} {...props} />;
});

export function PageHeader({ title, subtitle, actions }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight sm:text-[1.75rem]">{title}</h1>
        {subtitle && <p className="mt-1 text-(--muted)">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, actions, children, className = "", bodyClass = "p-5" }: {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClass?: string;
}) {
  return (
    <section className={cx("rounded-(--radius) border border-(--line) bg-(--card)", className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-(--line) px-5 py-3.5">
          {title && <h2 className="font-semibold">{title}</h2>}
          {actions}
        </div>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: ReactNode; tone?: "warn" | "ok" }) {
  return (
    <div className="rounded-(--radius) border border-(--line) bg-(--card) px-5 py-4">
      <p className="text-sm text-(--muted)">{label}</p>
      <p className={cx("tabular mt-1 text-2xl font-bold tracking-tight", tone === "warn" && "text-amber-700", tone === "ok" && "text-emerald-700")}>
        {value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-(--muted)">{hint}</p>}
    </div>
  );
}

const tones = {
  gray: "bg-slate-100 text-slate-700",
  blue: "bg-sky-100 text-sky-800",
  green: "bg-emerald-100 text-emerald-800",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-800",
  violet: "bg-violet-100 text-violet-800",
  accent: "bg-(--accent-soft) text-(--accent-strong)",
} as const;

export type Tone = keyof typeof tones;

export function Badge({ tone = "gray", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", tones[tone], className)}>
      {children}
    </span>
  );
}

export function Avatar({ name, color, size = "md" }: { name: string; color?: string; size?: "sm" | "md" | "lg" }) {
  const dims = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-14 text-lg" }[size];
  return (
    <span
      aria-hidden="true"
      className={cx("grid shrink-0 place-items-center rounded-full font-semibold text-white", dims)}
      style={{ background: color ?? "var(--accent)" }}
    >
      {initials(name)}
    </span>
  );
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-(--line) px-6 py-12 text-center">
      {icon && <div className="text-(--muted)">{icon}</div>}
      <p className="mt-3 font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-(--muted)">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  return (
    <label className="relative block w-full sm:w-72">
      <span className="sr-only">{label}</span>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-(--muted)" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-(--line) bg-(--card) py-2.5 pr-3 pl-9 text-[15px]"
      />
    </label>
  );
}

export const inputClass =
  "mt-1 w-full rounded-lg border border-(--line) bg-(--card) px-3 py-2.5 text-[15px] aria-invalid:border-red-500";

export function Field({ label, error, hint, children, className = "" }: { label: string; error?: string | false; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="text-sm font-medium">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-red-700">{error}</span> : hint ? <span className="mt-1 block text-xs text-(--muted)">{hint}</span> : null}
    </label>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; label: ReactNode }[]; value: T; onChange: (id: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto border-b border-(--line) px-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={value === tab.id}
          onClick={() => onChange(tab.id)}
          className="-mb-px shrink-0 border-b-2 border-transparent px-3 py-2.5 text-[15px] font-medium text-(--muted) hover:text-(--ink) aria-selected:border-(--accent) aria-selected:text-(--ink)"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

// Aviso rápido no canto da tela ("Consulta marcada")
let pushToast: (text: string) => void = () => {};
export const toast = (text: string) => pushToast(text);

export function Toaster() {
  const [items, setItems] = useState<{ id: number; text: string }[]>([]);
  useEffect(() => {
    pushToast = (text) => {
      const id = Date.now() + Math.random();
      setItems((list) => [...list.slice(-2), { id, text }]);
      setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 3000);
    };
    return () => {
      pushToast = () => {};
    };
  }, []);
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[120] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6" role="status" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className="anim-pop pointer-events-auto flex items-center gap-3 rounded-lg bg-[#1d2430] px-4 py-3 text-sm text-white shadow-lg">
          {t.text}
          <button type="button" onClick={() => setItems((list) => list.filter((x) => x.id !== t.id))} aria-label="Fechar aviso" className="text-white/70 hover:text-white">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>,
    document.body,
  );
}

/** No celular a tabela rola para o lado dentro da própria caixa */
export function TableWrap({ children }: { children: ReactNode }) {
  // relative: os textos só para leitor de tela (position: absolute) ficam
  // presos aqui dentro em vez de alargar a página inteira
  return <div className="relative overflow-x-auto">{children}</div>;
}

export const thClass = "border-b border-(--line) px-3 py-2.5 text-left text-xs font-semibold text-(--muted) whitespace-nowrap";
export const tdClass = "border-b border-(--line) px-3 py-3 align-middle";

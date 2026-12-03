import type { CSSProperties, ReactNode } from "react";
import { cx } from "../sistema/ui";

// Peças visuais da oficina mecânica: tema de corrida (asfalto, vermelho,
// bandeira quadriculada, velocímetro). Só a Torque usa; a assistência
// técnica continua com o layout padrão dos sistemas.

export const RACE = {
  red: "#e3242b",
  yellow: "#ffc21a",
  green: "#2bd576",
  asphalt: "#0e1015",
};

/** Faixa quadriculada (bandeira de chegada) */
export function Checkered({ className = "", size = 8 }: { className?: string; size?: number }) {
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        backgroundImage: "repeating-conic-gradient(#f2f2f2 0 25%, #111317 0 50%)",
        backgroundSize: `${size * 2}px ${size * 2}px`,
      }}
    />
  );
}

/** Linhas de velocidade em diagonal (decoração do banner) */
export function SpeedLines({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 240" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <g transform="skewX(-24)">
        <rect x="250" y="0" width="34" height="240" fill={RACE.red} />
        <rect x="296" y="0" width="12" height="240" fill={RACE.yellow} />
        <rect x="320" y="0" width="70" height="240" fill={RACE.red} opacity="0.85" />
        <rect x="402" y="0" width="8" height="240" fill="#ffffff" opacity="0.9" />
        <rect x="422" y="0" width="120" height="240" fill={RACE.red} opacity="0.55" />
      </g>
      {[30, 70, 118, 160, 205].map((y, i) => (
        <rect key={y} x={i % 2 ? 120 : 60} y={y} width={i % 2 ? 140 : 190} height="3" rx="1.5" fill="#ffffff" opacity={0.08 + i * 0.03} />
      ))}
    </svg>
  );
}

/** Placa no padrão Mercosul */
export function Plate({ value, className = "" }: { value?: string; className?: string }) {
  if (!value) return null;
  return (
    <span className={cx("inline-flex flex-col overflow-hidden rounded-[4px] border border-black/70 bg-white text-center leading-none text-[#111] shadow-sm", className)}>
      <span className="bg-[#1d4fa0] px-1.5 py-[2px] text-[7px] font-bold tracking-[0.3em] text-white">BRASIL</span>
      <span className="px-2 py-[3px] font-mono text-[13px] font-bold tracking-[0.12em]">{value}</span>
    </span>
  );
}

/**
 * Velocímetro: arco de 240° com a agulha no valor (0 a 1).
 * O texto do valor fica no meio, embaixo da agulha.
 */
export function Gauge({ value, color = RACE.red, size = 132, children }: { value: number; color?: string; size?: number; children?: ReactNode }) {
  const v = Math.max(0, Math.min(1, value));
  const start = 150; // graus, sentido horário a partir do eixo x
  const sweep = 240;
  const r = 52;
  const point = (deg: number, radius = r) => {
    const rad = (deg * Math.PI) / 180;
    return [60 + radius * Math.cos(rad), 60 + radius * Math.sin(rad)];
  };
  const arc = (from: number, to: number) => {
    const [x1, y1] = point(from);
    const [x2, y2] = point(to);
    return `M${x1} ${y1}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
  };
  const needle = start + sweep * v;
  const ticks = Array.from({ length: 11 }, (_, i) => start + (sweep / 10) * i);

  return (
    <div className="relative" style={{ width: size, height: size * 0.86 }}>
      <svg viewBox="0 0 120 104" className="size-full overflow-visible" aria-hidden="true">
        <path d={arc(start, start + sweep)} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="9" strokeLinecap="round" />
        <path d={arc(start, Math.max(start + 0.01, needle))} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
        {ticks.map((t, i) => {
          const [x1, y1] = point(t, 40);
          const [x2, y2] = point(t, i % 5 === 0 ? 33 : 36);
          return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.35)" strokeWidth={i % 5 === 0 ? 1.6 : 1} />;
        })}
        {/* A agulha sai do zero e sobe até o valor (ver .race-needle no index.css) */}
        <line x1="60" y1="60" x2="100" y2="60" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" className="race-needle" style={{ transformOrigin: "60px 60px", transform: `rotate(${needle}deg)` } as CSSProperties} />
        <circle cx="60" cy="60" r="5.5" fill="#ffffff" />
        <circle cx="60" cy="60" r="2.4" fill={color} />
      </svg>
      {children && <div className="absolute inset-x-0 bottom-0 text-center">{children}</div>}
    </div>
  );
}

/** Bandeirinha de corrida para o cabeçalho de cada pista */
export function Flag({ kind }: { kind: "white" | "yellow" | "red" | "checkered" }) {
  if (kind === "checkered") return <Checkered className="h-4 w-6 rounded-[2px] ring-1 ring-white/30" size={4} />;
  const color = { white: "#e9ecf1", yellow: RACE.yellow, red: RACE.red }[kind];
  return <span aria-hidden="true" className="block h-4 w-6 rounded-[2px]" style={{ background: color, boxShadow: `0 0 10px ${color}66` }} />;
}

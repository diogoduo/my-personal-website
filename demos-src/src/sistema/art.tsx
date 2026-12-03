// Desenhos que dão a cara de cada clínica: o dente e o brilho do
// odonto, as folhas e as patinhas do vet. Tudo decorativo (aria-hidden
// fica em quem usa).

export function ToothIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M7 3C4.8 3 3 4.8 3 7.5c0 2 .7 3.4 1.4 4.8.6 1.3.9 2.8 1.1 4.3L6 20c.2 1.2 1.9 1.3 2.2.1L9.5 15c.3-1 1-1.5 2.5-1.5s2.2.5 2.5 1.5l1.3 5.1c.3 1.2 2 1.1 2.2-.1l.5-3.4c.2-1.5.5-3 1.1-4.3.7-1.4 1.4-2.8 1.4-4.8C21 4.8 19.2 3 17 3c-1.8 0-3 1-5 1S8.8 3 7 3z" />
    </svg>
  );
}

function Sparkle({ x, y, size, opacity }: { x: number; y: number; size: number; opacity: number }) {
  const s = size / 2;
  return (
    <path
      d={`M${x} ${y - s}C${x + s * 0.18} ${y - s * 0.18} ${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y}C${x + s * 0.18} ${y + s * 0.18} ${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s}C${x - s * 0.18} ${y + s * 0.18} ${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y}C${x - s * 0.18} ${y - s * 0.18} ${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z`}
      fill="#ffffff"
      opacity={opacity}
    />
  );
}

/** Fundo do menu do odonto: um dente grande vazado e brilhos */
export function ClinicSidebarArt() {
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 264 800" preserveAspectRatio="xMidYMax slice">
      <circle cx="250" cy="90" r="120" fill="#ffffff" opacity="0.05" />
      <circle cx="10" cy="560" r="90" fill="#ffffff" opacity="0.04" />
      <g transform="translate(118 560) scale(7.2)" opacity="0.09" fill="none" stroke="#ffffff" strokeWidth="1.1">
        <path d="M7 3C4.8 3 3 4.8 3 7.5c0 2 .7 3.4 1.4 4.8.6 1.3.9 2.8 1.1 4.3L6 20c.2 1.2 1.9 1.3 2.2.1L9.5 15c.3-1 1-1.5 2.5-1.5s2.2.5 2.5 1.5l1.3 5.1c.3 1.2 2 1.1 2.2-.1l.5-3.4c.2-1.5.5-3 1.1-4.3.7-1.4 1.4-2.8 1.4-4.8C21 4.8 19.2 3 17 3c-1.8 0-3 1-5 1S8.8 3 7 3z" />
      </g>
      <Sparkle x={210} y={520} size={26} opacity={0.35} />
      <Sparkle x={236} y={556} size={12} opacity={0.3} />
      <Sparkle x={40} y={420} size={10} opacity={0.22} />
      <Sparkle x={220} y={250} size={14} opacity={0.18} />
    </svg>
  );
}

/** Brilhos do banner do painel do odonto */
export function ClinicHeroArt() {
  return (
    <svg className="absolute inset-y-0 right-0 h-full w-[55%] max-w-xl" viewBox="0 0 400 260" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <circle cx="330" cy="40" r="150" fill="#ffffff" opacity="0.07" />
      <circle cx="380" cy="230" r="90" fill="#ffffff" opacity="0.06" />
      <g transform="translate(250 40) scale(7.5)" fill="#ffffff" opacity="0.14">
        <path d="M7 3C4.8 3 3 4.8 3 7.5c0 2 .7 3.4 1.4 4.8.6 1.3.9 2.8 1.1 4.3L6 20c.2 1.2 1.9 1.3 2.2.1L9.5 15c.3-1 1-1.5 2.5-1.5s2.2.5 2.5 1.5l1.3 5.1c.3 1.2 2 1.1 2.2-.1l.5-3.4c.2-1.5.5-3 1.1-4.3.7-1.4 1.4-2.8 1.4-4.8C21 4.8 19.2 3 17 3c-1.8 0-3 1-5 1S8.8 3 7 3z" />
      </g>
      <Sparkle x={250} y={70} size={30} opacity={0.75} />
      <Sparkle x={385} y={150} size={18} opacity={0.6} />
      <Sparkle x={222} y={200} size={12} opacity={0.5} />
    </svg>
  );
}

const LEAF = "M0 0C14 -18 40 -22 60 -8C46 10 20 16 0 0Z";

function Leaf({ x, y, rotate, scale, color, opacity = 1 }: { x: number; y: number; rotate: number; scale: number; color: string; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
      <path d={LEAF} fill={color} />
      <path d="M2 -1C20 -8 38 -10 56 -8" stroke="#000000" strokeOpacity="0.15" strokeWidth="1.2" fill="none" />
    </g>
  );
}

function Paw({ x, y, scale, rotate, opacity }: { x: number; y: number; scale: number; rotate: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} fill="#f4f1e8" opacity={opacity}>
      <ellipse cx="0" cy="6" rx="7" ry="6" />
      <ellipse cx="-8" cy="-4" rx="2.8" ry="3.6" />
      <ellipse cx="-2.8" cy="-8.5" rx="2.8" ry="3.6" />
      <ellipse cx="2.8" cy="-8.5" rx="2.8" ry="3.6" />
      <ellipse cx="8" cy="-4" rx="2.8" ry="3.6" />
    </g>
  );
}

/** Fundo do menu do vet: folhas nos cantos e um rastro de patinhas */
export function NatureSidebarArt() {
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 264 800" preserveAspectRatio="xMidYMax slice">
      <Leaf x={200} y={30} rotate={150} scale={1.4} color="#2f5a3c" />
      <Leaf x={250} y={70} rotate={200} scale={1.1} color="#3c6e48" />
      <Leaf x={-10} y={690} rotate={-30} scale={1.6} color="#2f5a3c" />
      <Leaf x={20} y={760} rotate={-60} scale={1.3} color="#3c6e48" />
      <Leaf x={90} y={790} rotate={-80} scale={1} color="#c8e17f" opacity={0.35} />
      <Paw x={190} y={470} scale={0.9} rotate={20} opacity={0.08} />
      <Paw x={215} y={430} scale={0.9} rotate={30} opacity={0.07} />
      <Paw x={196} y={392} scale={0.9} rotate={15} opacity={0.06} />
      <Paw x={222} y={352} scale={0.9} rotate={28} opacity={0.05} />
    </svg>
  );
}

/** Folhas que emolduram a foto do banner do vet */
export function NatureHeroArt() {
  return (
    <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 800 280" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
      <Leaf x={-20} y={250} rotate={-40} scale={2.2} color="#2f5a3c" opacity={0.55} />
      <Leaf x={30} y={290} rotate={-70} scale={1.8} color="#c8e17f" opacity={0.25} />
      <Leaf x={420} y={-10} rotate={140} scale={1.6} color="#2f5a3c" opacity={0.45} />
      <Paw x={380} y={220} scale={1.2} rotate={18} opacity={0.12} />
      <Paw x={408} y={182} scale={1.2} rotate={28} opacity={0.1} />
    </svg>
  );
}

import { Link } from "react-router";
import { ClipboardList, Flag as FlagIcon, Plus, Wrench, Zap } from "lucide-react";
import { dateShort, daysFromToday, money, plural, todayIso } from "../shared/format";
import { cx } from "../sistema/ui";
import { orderTotal, osStatus, type Order, type OsStatus } from "./data";
import { Flag, Gauge, Plate, RACE, SpeedLines } from "./race";
import { raceDisplay } from "./RaceShell";

// Painel da oficina mecânica em clima de corrida: o banner com o
// velocímetro de ocupação do box, a telemetria do mês e as OS como
// carros em quatro pistas (do orçamento à bandeirada).

/** Vagas no box: base do velocímetro de ocupação */
const BOX_VAGAS = 10;
/** Meta de faturamento do mês, para a barra de telemetria */
const META_MES = 6000;

type State = {
  orders: Order[];
  clients: { id: string; name: string }[];
  stock: { id: string; name: string; qty: number; min: number }[];
};

const lanes: { status: OsStatus; flag: "white" | "yellow" | "red" | "checkered"; code: string; color: string; hint: string }[] = [
  { status: "orcamento", flag: "white", code: "P1", color: "#e9ecf1", hint: "Box de entrada" },
  { status: "aguardando", flag: "yellow", code: "P2", color: RACE.yellow, hint: "Bandeira amarela: esperando o cliente" },
  { status: "execucao", flag: "red", code: "P3", color: RACE.red, hint: "Na pista" },
  { status: "pronta", flag: "checkered", code: "P4", color: RACE.green, hint: "Bandeirada: é só avisar" },
];

const laneColor = Object.fromEntries(lanes.map((l) => [l.status, l.color])) as Record<string, string>;

export function RaceOrderCard({ order, base, client }: { order: Order; base: string; client?: string }) {
  const late = order.due < todayIso() && order.status !== "pronta";
  return (
    <Link
      to={`${base}/os/${order.id}`}
      className="group block rounded-xl border border-white/8 bg-[#1b2029] p-3.5 transition hover:-translate-y-0.5 hover:border-(--accent)/60 hover:shadow-[0_12px_30px_-14px_rgba(227,36,43,0.7)]"
      style={{ boxShadow: `inset 3px 0 0 ${laneColor[order.status] ?? "#e9ecf1"}` }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={cx(raceDisplay, "text-[1.6rem] leading-none text-white")}>
          <span className="text-(--accent)">#</span>
          {order.number}
        </span>
        {late ? (
          <span className="-skew-x-12 rounded-sm bg-(--accent) px-1.5 py-0.5 text-[11px] font-bold tracking-wider text-white uppercase">Atrasada</span>
        ) : (
          <span className="text-xs text-white/50">Até {dateShort(order.due)}</span>
        )}
      </div>
      <p className="mt-2 font-semibold text-white">{client}</p>
      <div className="mt-1.5 flex min-w-0 items-center gap-2">
        <Plate value={order.item.placa} className="shrink-0" />
        <span className="truncate text-sm text-white/60">{order.item.modelo}</span>
      </div>
      <p className="mt-2.5 line-clamp-2 text-sm text-white/80">{order.complaint}</p>
      <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2.5 text-sm">
        <span className="flex items-center gap-1.5 text-white/55">
          <Wrench className="size-3.5" aria-hidden="true" />
          {order.technician}
        </span>
        <span className="tabular font-bold text-white">{order.items.length ? money(orderTotal(order)) : "Sem orçamento"}</span>
      </div>
    </Link>
  );
}

/** Barra de LEDs, como o conta-giros: acende até o valor (0 a 1) */
function RevBar({ value, color }: { value: number; color: string }) {
  const lit = Math.round(Math.max(0, Math.min(1, value)) * 12);
  return (
    <div className="mt-3 flex gap-1" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <span
          key={i}
          className="h-1.5 flex-1 -skew-x-12 rounded-[1px]"
          style={{ background: i < lit ? color : "rgba(255,255,255,0.08)", boxShadow: i < lit ? `0 0 8px ${color}88` : undefined }}
        />
      ))}
    </div>
  );
}

function Telemetry({ label, value, hint, color, progress }: { label: string; value: React.ReactNode; hint: string; color: string; progress: number }) {
  return (
    <div className="relative overflow-hidden rounded-(--radius) border border-white/8 bg-(--card) px-4 py-4">
      <p className="text-[11px] font-semibold tracking-[0.18em] text-white/55 uppercase">{label}</p>
      <p className={cx(raceDisplay, "tabular mt-1 text-[2rem] leading-none text-white")}>{value}</p>
      <p className="mt-1 text-xs text-white/50">{hint}</p>
      <RevBar value={progress} color={color} />
    </div>
  );
}

export function PitWall({ state, base }: { state: State; base: string }) {
  const open = state.orders.filter((o) => !["entregue", "cancelada"].includes(o.status));
  const delivered = state.orders.filter((o) => o.status === "entregue" && o.history.at(-1)!.date >= daysFromToday(-30));
  const revenue = delivered.reduce((s, o) => s + orderTotal(o), 0);
  const low = state.stock.filter((s) => s.qty <= s.min);
  const ready = state.orders.filter((o) => o.status === "pronta").length;
  const occupancy = open.length / BOX_VAGAS;

  return (
    <>
      <section className="relative overflow-hidden rounded-[1.25rem] border border-white/10 bg-[linear-gradient(135deg,#1a1f28_0%,#0e1015_65%)]">
        <SpeedLines className="absolute inset-y-0 right-0 h-full w-[62%]" />
        <div className="absolute inset-y-0 right-0 w-[62%] bg-[linear-gradient(90deg,#13161c_0%,rgba(19,22,28,0.75)_35%,rgba(19,22,28,0.2)_100%)]" aria-hidden="true" />
        <div className="relative grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:p-10">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.3em] text-[#ffc21a] uppercase">
              <Zap className="size-4 fill-current" aria-hidden="true" />
              Pit stop de hoje
            </p>
            <h1 data-hero className={cx(raceDisplay, "mt-3 text-[3.4rem] leading-[0.86] text-white sm:text-7xl")}>
              {plural(open.length, "carro", "carros")}
              <span className="block text-(--accent) [text-shadow:0_0_30px_rgba(227,36,43,0.55)]">no box</span>
            </h1>
            <p className="mt-4 max-w-md text-white/70">
              {ready ? `${plural(ready, "carro pronto", "carros prontos")} para a bandeirada. Avise o cliente e libere a vaga.` : "Nenhum carro pronto ainda. Bora acelerar."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={`${base}/os/nova`} className="inline-flex -skew-x-12 items-center rounded-md bg-(--accent) px-5 py-3 font-bold text-white shadow-[0_0_24px_rgba(227,36,43,0.45)] hover:bg-(--accent-strong)">
                <span className="inline-flex skew-x-12 items-center gap-2"><Plus className="size-4" aria-hidden="true" />Nova OS</span>
              </Link>
              <Link to={`${base}/os`} className="inline-flex -skew-x-12 items-center rounded-md border border-white/20 px-5 py-3 font-semibold text-white hover:bg-white/8">
                <span className="inline-flex skew-x-12 items-center gap-2"><ClipboardList className="size-4" aria-hidden="true" />Todas as OS</span>
              </Link>
            </div>
          </div>
          <div className="justify-self-center rounded-full bg-black/35 p-4 ring-1 ring-white/10 backdrop-blur-sm lg:justify-self-end">
            <Gauge value={occupancy} size={200} color={occupancy > 0.85 ? RACE.red : RACE.yellow}>
              <p className={cx(raceDisplay, "tabular text-[2.6rem] leading-none text-white")}>{Math.round(occupancy * 100)}%</p>
              <p className="text-[10px] font-semibold tracking-[0.25em] text-white/55 uppercase">Box ocupado</p>
            </Gauge>
          </div>
        </div>
      </section>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Telemetry label="Abertas" value={open.length} hint={`de ${BOX_VAGAS} vagas no box`} color={RACE.red} progress={occupancy} />
        <Telemetry label="Prontas p/ retirada" value={ready} hint="Avise o cliente" color={RACE.green} progress={ready / Math.max(open.length, 1)} />
        <Telemetry label="Faturado em 30 dias" value={money(revenue)} hint={`Meta do mês: ${money(META_MES)}`} color={RACE.yellow} progress={revenue / META_MES} />
        <Telemetry
          label="Estoque baixo"
          value={low.length}
          hint={low.length ? low.map((l) => l.name.split(" ")[0]).slice(0, 2).join(", ") : "Tudo certo"}
          color={low.length ? RACE.yellow : RACE.green}
          progress={low.length ? low.length / state.stock.length : 1}
        />
      </div>

      <div className="mt-9 flex flex-wrap items-end justify-between gap-2">
        <h2 className={cx(raceDisplay, "flex items-center gap-2 text-3xl text-white")}>
          <FlagIcon className="size-6 text-(--accent)" aria-hidden="true" />
          Grid da oficina
        </h2>
        <p className="text-sm text-white/50">Cada pista é uma etapa da OS, da entrada à bandeirada.</p>
      </div>

      <div className="mt-4 -mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="grid min-w-[64rem] grid-cols-4 gap-4">
          {lanes.map((lane) => {
            const list = state.orders.filter((o) => o.status === lane.status).sort((a, b) => a.due.localeCompare(b.due));
            return (
              <section
                key={lane.status}
                aria-labelledby={`pista-${lane.status}`}
                className="rounded-2xl border border-white/8 bg-[#12151b] p-3"
                style={{
                  backgroundImage: "repeating-linear-gradient(180deg, rgba(255,255,255,0.12) 0 16px, transparent 16px 34px)",
                  backgroundSize: "2px 100%",
                  backgroundPosition: "50% 0",
                  backgroundRepeat: "no-repeat",
                }}
              >
                <div className="mb-3 rounded-xl bg-[#0a0b0e] px-3 py-2.5" style={{ boxShadow: `inset 0 -2px 0 ${lane.color}` }}>
                  <div className="flex items-center gap-2.5">
                    <Flag kind={lane.flag} />
                    <span className={cx(raceDisplay, "text-lg leading-none")} style={{ color: lane.color }}>{lane.code}</span>
                    <h3 id={`pista-${lane.status}`} className="flex-1 truncate text-sm font-bold text-white">{osStatus[lane.status].label}</h3>
                    <span className="tabular rounded-sm bg-white/10 px-1.5 py-0.5 text-xs font-bold text-white">{list.length}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-white/45">{lane.hint}</p>
                </div>
                <div className="space-y-3">
                  {list.map((o) => <RaceOrderCard key={o.id} order={o} base={base} client={state.clients.find((c) => c.id === o.clientId)?.name} />)}
                  {!list.length && <p className="rounded-xl bg-[#12151b] px-1 py-6 text-center text-sm text-white/40">Pista livre.</p>}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}

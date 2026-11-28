import { ChevronLeft, ChevronRight } from "lucide-react";
import { dateLong, daysFromToday, fromIso, isoDate } from "../shared/format";
import { endTime, toMinutes, toTime, type Appointment } from "./appointments";
import { Button, cx } from "./ui";

export interface Professional {
  id: string;
  name: string;
  color: string;
}

interface AgendaProps {
  appointments: Appointment[];
  professionals: Professional[];
  subjectName: (id: string) => string;
  date: string;
  onDate: (date: string) => void;
  view: "dia" | "semana";
  onView: (view: "dia" | "semana") => void;
  onSlot: (date: string, time: string, professionalId: string) => void;
  onOpen: (appointment: Appointment) => void;
  startHour?: number;
  endHour?: number;
}

const ROW = 44; // altura de 30 minutos, em px
const STEP = 30;

const shift = (iso: string, days: number) => {
  const d = fromIso(iso);
  d.setDate(d.getDate() + days);
  return isoDate(d);
};

/** Segunda-feira da semana da data */
const monday = (iso: string) => {
  const d = fromIso(iso);
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  return isoDate(d);
};

export default function Agenda({
  appointments,
  professionals,
  subjectName,
  date,
  onDate,
  view,
  onView,
  onSlot,
  onOpen,
  startHour = 8,
  endHour = 19,
}: AgendaProps) {
  const slots = Array.from({ length: ((endHour - startHour) * 60) / STEP }, (_, i) => toTime(startHour * 60 + i * STEP));
  const height = slots.length * ROW;
  const today = daysFromToday(0);

  const columns =
    view === "dia"
      ? professionals.map((p) => ({ key: p.id, label: p.name, date, professional: p as Professional | null, color: p.color }))
      : Array.from({ length: 6 }, (_, i) => {
          const d = shift(monday(date), i);
          return {
            key: d,
            label: fromIso(d).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit" }).replace(".", ""),
            date: d,
            professional: null,
            color: "",
          };
        });

  const label =
    view === "dia"
      ? dateLong(date)
      : `${fromIso(monday(date)).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })} a ${fromIso(shift(monday(date), 5)).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })}`;

  const colorOf = (id: string) => professionals.find((p) => p.id === id)?.color ?? "#64748b";

  return (
    <div className="rounded-xl border border-(--line) bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-(--line) p-3">
        <div className="flex items-center gap-1">
          <Button variant="secondary" size="sm" onClick={() => onDate(shift(date, view === "dia" ? -1 : -7))} aria-label={view === "dia" ? "Dia anterior" : "Semana anterior"}>
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
          <Button variant="secondary" size="sm" onClick={() => onDate(today)}>Hoje</Button>
          <Button variant="secondary" size="sm" onClick={() => onDate(shift(date, view === "dia" ? 1 : 7))} aria-label={view === "dia" ? "Próximo dia" : "Próxima semana"}>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
        <p className="mr-auto font-semibold first-letter:uppercase" aria-live="polite">{label}</p>
        <div className="flex rounded-lg border border-(--line) p-0.5" role="group" aria-label="Visão da agenda">
          {(["dia", "semana"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => onView(v)}
              className="rounded-md px-3 py-1 text-sm font-medium text-(--muted) aria-pressed:bg-(--accent) aria-pressed:text-white"
            >
              {v === "dia" ? "Dia" : "Semana"}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="grid" style={{ gridTemplateColumns: `3.5rem repeat(${columns.length}, minmax(${view === "dia" ? "11rem" : "8.5rem"}, 1fr))` }}>
          {/* Cabeçalho das colunas */}
          <div className="sticky left-0 z-10 border-b border-(--line) bg-white" />
          {columns.map((col) => (
            <div key={col.key} className={cx("border-b border-l border-(--line) px-3 py-2 text-sm font-semibold", col.date === today && view === "semana" && "bg-(--accent-soft) text-(--accent-strong)")}>
              {col.professional ? (
                <span className="flex items-center gap-2">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: col.color }} aria-hidden="true" />
                  <span className="truncate">{col.label}</span>
                </span>
              ) : (
                <span className="capitalize">{col.label}</span>
              )}
            </div>
          ))}

          {/* Horários */}
          <div className="sticky left-0 z-10 bg-white">
            {slots.map((time) => (
              <div key={time} className="tabular pr-2 text-right text-xs text-(--muted)" style={{ height: ROW }}>
                {/* sobe meia linha só o texto, para ficar em cima do traço da hora */}
                {time.endsWith(":00") && <span className="relative -top-2">{time}</span>}
              </div>
            ))}
          </div>

          {columns.map((col) => {
            const items = appointments.filter(
              (a) => a.date === col.date && (!col.professional || a.professionalId === col.professional.id),
            );
            return (
              <div key={col.key} className="relative border-l border-(--line)" style={{ height }}>
                {slots.map((time) => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => onSlot(col.date, time, col.professional?.id ?? professionals[0].id)}
                    className={cx("block w-full border-b hover:bg-(--accent-soft)/60", time.endsWith(":30") ? "border-(--line)" : "border-dashed border-(--line)/70")}
                    style={{ height: ROW }}
                    aria-label={`Marcar ${dateLong(col.date)} às ${time}${col.professional ? ` com ${col.professional.name}` : ""}`}
                  />
                ))}
                {items.map((a) => {
                  const top = ((toMinutes(a.start) - startHour * 60) / STEP) * ROW;
                  const h = Math.max((a.duration / STEP) * ROW - 3, 26);
                  const dim = a.status === "cancelada" || a.status === "faltou";
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => onOpen(a)}
                      className={cx(
                        "absolute inset-x-1 overflow-hidden rounded-md border-l-4 px-2 py-1 text-left text-xs shadow-sm hover:z-10 hover:shadow-md",
                        dim ? "bg-slate-50 opacity-60" : "bg-white",
                        a.status === "cancelada" && "line-through",
                      )}
                      style={{ top: top + 1, height: h, borderColor: colorOf(a.professionalId), background: dim ? undefined : `color-mix(in srgb, ${colorOf(a.professionalId)} 10%, white)` }}
                    >
                      <span className="tabular block font-semibold">{a.start}–{endTime(a)}</span>
                      <span className="block truncate font-medium">{subjectName(a.subjectId)}</span>
                      {h > 50 && <span className="block truncate text-(--muted)">{a.kind}</span>}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

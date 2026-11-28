import type { Tone } from "./ui";

// Consultas da agenda (odonto e vet usam o mesmo formato).

export type AppointmentStatus = "agendada" | "confirmada" | "em_atendimento" | "atendida" | "faltou" | "cancelada";

export interface Appointment {
  id: string;
  /** paciente (odonto) ou pet (vet) */
  subjectId: string;
  /** dentista ou veterinário */
  professionalId: string;
  date: string;
  /** "09:30" */
  start: string;
  /** minutos */
  duration: number;
  /** procedimento ou tipo de atendimento */
  kind: string;
  status: AppointmentStatus;
  notes?: string;
}

export const statusInfo: Record<AppointmentStatus, { label: string; tone: Tone }> = {
  agendada: { label: "Agendada", tone: "gray" },
  confirmada: { label: "Confirmada", tone: "blue" },
  em_atendimento: { label: "Em atendimento", tone: "violet" },
  atendida: { label: "Atendida", tone: "green" },
  faltou: { label: "Faltou", tone: "amber" },
  cancelada: { label: "Cancelada", tone: "red" },
};

/** Próximo passo natural de cada situação (botão rápido no painel) */
export const nextStep: Partial<Record<AppointmentStatus, { to: AppointmentStatus; label: string }>> = {
  agendada: { to: "confirmada", label: "Confirmar" },
  confirmada: { to: "em_atendimento", label: "Iniciar" },
  em_atendimento: { to: "atendida", label: "Finalizar" },
};

export const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export const endTime = (a: Pick<Appointment, "start" | "duration">) => toTime(toMinutes(a.start) + a.duration);

/** Duas consultas do mesmo profissional se sobrepõem? */
export const overlaps = (a: Pick<Appointment, "start" | "duration">, b: Pick<Appointment, "start" | "duration">) => {
  const a0 = toMinutes(a.start), a1 = a0 + a.duration;
  const b0 = toMinutes(b.start), b1 = b0 + b.duration;
  return a0 < b1 && b0 < a1;
};

/** Conflito: mesmo profissional, mesmo dia, horário sobreposto (ignora canceladas) */
export const findConflict = (list: Appointment[], candidate: Omit<Appointment, "id" | "status"> & { id?: string }) =>
  list.find(
    (a) =>
      a.id !== candidate.id &&
      a.status !== "cancelada" &&
      a.professionalId === candidate.professionalId &&
      a.date === candidate.date &&
      overlaps(a, candidate),
  );

export const byTime = (a: Appointment, b: Appointment) =>
  a.date === b.date ? toMinutes(a.start) - toMinutes(b.start) : a.date.localeCompare(b.date);

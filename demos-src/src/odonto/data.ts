import { daysFromToday, fromIso } from "../shared/format";
import { createStore } from "../shared/store";
import type { Appointment, AppointmentStatus } from "../sistema/appointments";

// Clínica fictícia Sorriso Pleno. Todas as datas são relativas a hoje,
// então a agenda sempre tem consultas no dia em que a demo é aberta.

export interface Patient {
  id: string;
  name: string;
  birth: string;
  phone: string;
  email: string;
  plan: string;
  since: string;
  notes: string;
}

export type ToothCondition = "carie" | "restauracao" | "canal" | "extracao" | "implante" | "coroa" | "ausente";

export interface ToothMark {
  condition: ToothCondition;
  /** false = a tratar; true = já feito */
  done: boolean;
  note?: string;
}

export interface BudgetItem {
  id: string;
  procedureId: string;
  tooth?: number;
  price: number;
}

export type BudgetStatus = "aberto" | "aprovado" | "recusado";

export interface Budget {
  id: string;
  patientId: string;
  date: string;
  items: BudgetItem[];
  /** desconto em % */
  discount: number;
  installments: number;
  status: BudgetStatus;
}

export interface OdontoState {
  patients: Patient[];
  appointments: Appointment[];
  odontograms: Record<string, Record<number, ToothMark>>;
  budgets: Budget[];
}

export const clinic = { name: "Sorriso Pleno Odontologia", short: "SP" };

export const dentists = [
  { id: "d1", name: "Dra. Camila Rocha", color: "#0f9488", specialty: "Clínica geral e endodontia" },
  { id: "d2", name: "Dr. Felipe Andrade", color: "#6366f1", specialty: "Cirurgia e implantes" },
  { id: "d3", name: "Dra. Lívia Tanaka", color: "#db6b3f", specialty: "Ortodontia" },
];

export const procedures = [
  { id: "avaliacao", name: "Avaliação e plano de tratamento", price: 150 },
  { id: "limpeza", name: "Limpeza (profilaxia)", price: 220 },
  { id: "restauracao", name: "Restauração em resina", price: 280 },
  { id: "canal", name: "Tratamento de canal", price: 950 },
  { id: "extracao", name: "Extração simples", price: 300 },
  { id: "implante", name: "Implante com coroa", price: 3800 },
  { id: "coroa", name: "Coroa de porcelana", price: 1600 },
  { id: "clareamento", name: "Clareamento a laser", price: 1200 },
  { id: "aparelho", name: "Manutenção de aparelho", price: 180 },
  { id: "raio-x", name: "Raio-X panorâmico", price: 120 },
];

export const procedureName = (id: string) => procedures.find((p) => p.id === id)?.name ?? id;

export const conditions: Record<ToothCondition, { label: string; color: string; procedure?: string }> = {
  carie: { label: "Cárie", color: "#e5484d", procedure: "restauracao" },
  restauracao: { label: "Restauração", color: "#3b82f6" },
  canal: { label: "Canal", color: "#8b5cf6", procedure: "canal" },
  extracao: { label: "Extração", color: "#1f2937", procedure: "extracao" },
  implante: { label: "Implante", color: "#64748b", procedure: "implante" },
  coroa: { label: "Coroa", color: "#f59e0b", procedure: "coroa" },
  ausente: { label: "Ausente", color: "#cbd5e1" },
};

export const appointmentKinds = [
  { label: "Avaliação", duration: 30 },
  { label: "Limpeza", duration: 45 },
  { label: "Restauração", duration: 60 },
  { label: "Tratamento de canal", duration: 90 },
  { label: "Extração", duration: 45 },
  { label: "Clareamento", duration: 60 },
  { label: "Manutenção de aparelho", duration: 30 },
  { label: "Retorno", duration: 30 },
];

/** Total do orçamento com desconto */
export const budgetTotal = (budget: Pick<Budget, "items" | "discount">) => {
  const gross = budget.items.reduce((sum, item) => sum + item.price, 0);
  return Math.round(gross * (1 - budget.discount / 100) * 100) / 100;
};

/** Itens de orçamento a partir dos dentes marcados "a tratar" */
export const itemsFromOdontogram = (marks: Record<number, ToothMark> = {}): Omit<BudgetItem, "id">[] =>
  Object.entries(marks)
    .filter(([, mark]) => !mark.done && conditions[mark.condition].procedure)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([tooth, mark]) => {
      const procedureId = conditions[mark.condition].procedure!;
      return { procedureId, tooth: Number(tooth), price: procedures.find((p) => p.id === procedureId)!.price };
    });

// ---------------------------------------------------------------
// Dados de exemplo

const people: [string, string, string, string][] = [
  ["Ana Paula Ribeiro", "1988-03-14", "Particular", "Prefere horários de manhã."],
  ["Marcos Vinícius Teixeira", "1979-11-02", "Plano DentalVida", "Sensibilidade ao frio no lado esquerdo."],
  ["Beatriz Nogueira", "1995-07-21", "Particular", ""],
  ["Roberto Sampaio", "1966-01-30", "Plano Sorria+", "Hipertenso, usa losartana."],
  ["Júlia Fernandes", "2001-09-09", "Particular", ""],
  ["Carlos Eduardo Lima", "1983-05-17", "Plano DentalVida", ""],
  ["Fernanda Costa", "1990-12-05", "Particular", "Alergia a látex."],
  ["Gustavo Henrique Alves", "1975-04-26", "Plano Sorria+", ""],
  ["Mariana Duarte", "1998-02-11", "Particular", ""],
  ["Lucas Martins", "2008-06-18", "Particular", "Responsável: Renata Martins (mãe)."],
  ["Sofia Carvalho", "2010-10-03", "Plano DentalVida", "Responsável: André Carvalho (pai)."],
  ["Pedro Almeida", "1992-08-29", "Particular", ""],
  ["Helena Prado", "1958-12-22", "Plano Sorria+", "Usa prótese parcial inferior."],
  ["Rafael Moreira", "1987-03-08", "Particular", ""],
  ["Patrícia Gomes", "1971-07-15", "Plano DentalVida", ""],
  ["Thiago Barbosa", "1999-01-27", "Particular", ""],
];

const slug = (name: string) => name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(" ")[0];

function seed(): OdontoState {
  const patients: Patient[] = people.map(([name, birth, plan, notes], i) => ({
    id: `p${i + 1}`,
    name,
    birth,
    phone: `(11) 90000-${String(1200 + i * 7).padStart(4, "0")}`,
    email: `${slug(name)}${i + 1}@exemplo.com`,
    plan,
    since: daysFromToday(-(400 - i * 22)),
    notes,
  }));

  const appointments: Appointment[] = [];
  let n = 0;
  const add = (day: number, professionalId: string, start: string, patient: number, kind: string, status: AppointmentStatus) => {
    const info = appointmentKinds.find((k) => k.label === kind)!;
    appointments.push({ id: `c${++n}`, subjectId: `p${patient}`, professionalId, date: daysFromToday(day), start, duration: info.duration, kind, status });
  };

  // Hoje, montado à mão
  add(0, "d1", "08:30", 1, "Limpeza", "atendida");
  add(0, "d1", "09:30", 2, "Restauração", "em_atendimento");
  add(0, "d1", "11:00", 3, "Avaliação", "confirmada");
  add(0, "d1", "14:00", 4, "Tratamento de canal", "agendada");
  add(0, "d1", "16:00", 5, "Retorno", "agendada");
  add(0, "d2", "09:00", 6, "Extração", "atendida");
  add(0, "d2", "10:00", 7, "Clareamento", "faltou");
  add(0, "d2", "13:30", 8, "Avaliação", "confirmada");
  add(0, "d2", "15:00", 9, "Restauração", "agendada");
  add(0, "d3", "10:00", 10, "Manutenção de aparelho", "confirmada");
  add(0, "d3", "10:30", 11, "Manutenção de aparelho", "agendada");
  add(0, "d3", "14:30", 12, "Avaliação", "agendada");
  add(0, "d3", "17:00", 13, "Manutenção de aparelho", "confirmada");

  // Outros dias: alguns horários por dentista, sem conflito
  const times = ["08:30", "10:00", "11:30", "14:00", "15:30", "17:00"];
  const kinds = ["Limpeza", "Restauração", "Avaliação", "Retorno", "Extração", "Manutenção de aparelho"];
  let r = 11;
  const rnd = (max: number) => {
    r = (r * 9301 + 49297) % 233280;
    return Math.floor((r / 233280) * max);
  };
  for (let day = -21; day <= 21; day++) {
    if (day === 0) continue;
    const weekday = fromIso(daysFromToday(day)).getDay();
    if (weekday === 0) continue;
    for (const dentist of dentists) {
      const count = weekday === 6 ? 1 : 2 + rnd(3);
      const used = new Set<number>();
      for (let k = 0; k < count; k++) {
        let slot = rnd(times.length);
        while (used.has(slot)) slot = (slot + 1) % times.length;
        used.add(slot);
        const kind = dentist.id === "d3" ? (rnd(4) ? "Manutenção de aparelho" : "Avaliação") : kinds[rnd(kinds.length - 1)];
        const patient = 1 + rnd(people.length);
        const status: AppointmentStatus =
          day < 0 ? (rnd(25) === 0 ? "faltou" : "atendida") : day === 1 ? "agendada" : rnd(3) ? "agendada" : "confirmada";
        add(day, dentist.id, times[slot], patient, kind, status);
      }
    }
  }

  const odontograms: OdontoState["odontograms"] = {
    p1: { 17: { condition: "restauracao", done: true }, 27: { condition: "restauracao", done: true } },
    p2: {
      16: { condition: "carie", done: false },
      26: { condition: "carie", done: false, note: "Cárie oclusal profunda" },
      36: { condition: "restauracao", done: true },
      46: { condition: "canal", done: false },
    },
    p4: {
      14: { condition: "restauracao", done: true },
      36: { condition: "canal", done: false },
      48: { condition: "extracao", done: false, note: "Siso incluso" },
      37: { condition: "coroa", done: false },
    },
    p7: { 46: { condition: "implante", done: false }, 11: { condition: "restauracao", done: true } },
    p9: { 25: { condition: "carie", done: false }, 35: { condition: "carie", done: false } },
    p13: { 36: { condition: "ausente", done: true }, 37: { condition: "ausente", done: true }, 46: { condition: "implante", done: true } },
  };

  const item = (procedureId: string, tooth?: number) => ({
    id: `i${procedureId}${tooth ?? ""}`,
    procedureId,
    tooth,
    price: procedures.find((p) => p.id === procedureId)!.price,
  });

  const budgets: Budget[] = [
    { id: "o1", patientId: "p2", date: daysFromToday(-2), items: [item("restauracao", 16), item("restauracao", 26), item("canal", 46)], discount: 5, installments: 6, status: "aberto" },
    { id: "o2", patientId: "p4", date: daysFromToday(-12), items: [item("canal", 36), item("coroa", 37), item("extracao", 48)], discount: 10, installments: 10, status: "aprovado" },
    { id: "o3", patientId: "p7", date: daysFromToday(-5), items: [item("implante", 46), item("raio-x")], discount: 0, installments: 12, status: "aberto" },
    { id: "o4", patientId: "p6", date: daysFromToday(-24), items: [item("clareamento")], discount: 0, installments: 3, status: "recusado" },
    { id: "o5", patientId: "p9", date: daysFromToday(-1), items: [item("restauracao", 25), item("restauracao", 35)], discount: 0, installments: 2, status: "aberto" },
    { id: "o6", patientId: "p12", date: daysFromToday(-8), items: [item("avaliacao"), item("limpeza"), item("raio-x")], discount: 0, installments: 1, status: "aprovado" },
    { id: "o7", patientId: "p13", date: daysFromToday(-18), items: [item("implante", 46)], discount: 8, installments: 12, status: "aprovado" },
  ];

  return { patients, appointments, odontograms, budgets };
}

export const odontoStore = createStore<OdontoState>("odonto", 1, seed);

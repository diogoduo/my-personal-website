import { daysFromToday, diffDays, fromIso, isoDate, todayIso } from "../shared/format";
import { createStore } from "../shared/store";
import type { Appointment, AppointmentStatus } from "../sistema/appointments";

// Clínica veterinária fictícia Patas & Pelos. Datas relativas a hoje.

export type Species = "Cão" | "Gato";

export interface Tutor {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
}

export interface Pet {
  id: string;
  tutorId: string;
  name: string;
  species: Species;
  breed: string;
  sex: "Macho" | "Fêmea";
  birth: string;
  neutered: boolean;
  coat: string;
  allergies: string;
  weights: { date: string; kg: number }[];
}

export interface Vaccine {
  id: string;
  petId: string;
  name: string;
  date: string;
  /** próxima dose */
  next: string;
  batch: string;
  vetId: string;
}

export interface MedicalRecord {
  id: string;
  petId: string;
  vetId: string;
  date: string;
  reason: string;
  exam: string;
  diagnosis: string;
  prescription: string;
  weight?: number;
  temperature?: number;
}

export interface VetState {
  tutors: Tutor[];
  pets: Pet[];
  appointments: Appointment[];
  vaccines: Vaccine[];
  records: MedicalRecord[];
}

export const vets = [
  { id: "v1", name: "Dra. Renata Lopes", color: "#2f7d4f" },
  { id: "v2", name: "Dr. Henrique Sato", color: "#7c5cdb" },
];

export const appointmentKinds = [
  { label: "Consulta", duration: 30 },
  { label: "Vacina", duration: 15 },
  { label: "Retorno", duration: 30 },
  { label: "Exames", duration: 30 },
  { label: "Castração (avaliação)", duration: 45 },
];

/** Vacinas e o intervalo até a próxima dose, em dias */
export const vaccineCatalog: { name: string; species: Species[]; interval: number }[] = [
  { name: "V10 (polivalente)", species: ["Cão"], interval: 365 },
  { name: "Antirrábica", species: ["Cão", "Gato"], interval: 365 },
  { name: "Gripe canina", species: ["Cão"], interval: 365 },
  { name: "Giárdia", species: ["Cão"], interval: 365 },
  { name: "V5 felina", species: ["Gato"], interval: 365 },
  { name: "FeLV (leucemia felina)", species: ["Gato"], interval: 365 },
];

export type VaccineState = "em_dia" | "vence_logo" | "atrasada";

/** Em dia, vence em até 30 dias ou atrasada */
export const vaccineState = (vaccine: Pick<Vaccine, "next">, today = todayIso()): VaccineState => {
  const days = diffDays(today, vaccine.next);
  if (days < 0) return "atrasada";
  if (days <= 30) return "vence_logo";
  return "em_dia";
};

/** Só a dose mais recente de cada vacina importa para saber se está em dia */
export const latestVaccines = (list: Vaccine[]) => {
  const map = new Map<string, Vaccine>();
  for (const v of [...list].sort((a, b) => a.date.localeCompare(b.date))) map.set(`${v.petId}|${v.name}`, v);
  return [...map.values()];
};

export const addDays = (iso: string, days: number) => {
  const d = fromIso(iso);
  d.setDate(d.getDate() + days);
  return isoDate(d);
};

// ---------------------------------------------------------------

function seed(): VetState {
  const tutors: Tutor[] = [
    ["Carolina Mendes", "Rua Harmonia, 210, Vila Madalena"],
    ["Eduardo Pires", "Rua Girassol, 88, Vila Madalena"],
    ["Luana Freitas", "Rua Fradique Coutinho, 1500, Pinheiros"],
    ["Ricardo Okamoto", "Av. Pompeia, 900, Pompeia"],
    ["Tatiane Souza", "Rua Cardeal Arcoverde, 600, Pinheiros"],
    ["Marcelo Antunes", "Rua Aspicuelta, 45, Vila Madalena"],
    ["Bianca Rezende", "Rua Mourato Coelho, 1200, Pinheiros"],
    ["Fábio Costa", "Rua Wisard, 300, Vila Madalena"],
  ].map(([name, address], i) => ({
    id: `t${i + 1}`,
    name,
    address,
    phone: `(11) 90000-${String(3400 + i * 13).padStart(4, "0")}`,
    email: `${name.split(" ")[0].toLowerCase()}@exemplo.com`,
  }));

  const pet = (id: string, tutorId: string, name: string, species: Species, breed: string, sex: Pet["sex"], birth: string, neutered: boolean, coat: string, allergies: string, weights: [number, number][]): Pet => ({
    id, tutorId, name, species, breed, sex, birth, neutered, coat, allergies,
    weights: weights.map(([day, kg]) => ({ date: daysFromToday(day), kg })),
  });

  const pets: Pet[] = [
    pet("a1", "t1", "Thor", "Cão", "Golden Retriever", "Macho", "2021-04-10", true, "Dourado", "", [[-300, 29.5], [-200, 31.2], [-90, 32.8], [-10, 33.4]]),
    pet("a2", "t1", "Mia", "Gato", "Sem raça definida", "Fêmea", "2022-08-02", true, "Rajada", "", [[-250, 3.6], [-120, 3.9], [-20, 4.1]]),
    pet("a3", "t2", "Pipoca", "Cão", "Shih-tzu", "Fêmea", "2019-02-18", true, "Branco e caramelo", "Frango (dermatite)", [[-330, 6.9], [-180, 7.4], [-30, 7.1]]),
    pet("a4", "t3", "Nina", "Cão", "Border Collie", "Fêmea", "2023-01-07", false, "Preto e branco", "", [[-280, 14.2], [-160, 16.8], [-40, 17.5]]),
    pet("a5", "t4", "Simba", "Gato", "Maine Coon", "Macho", "2020-11-30", true, "Laranja", "", [[-310, 7.2], [-150, 7.6], [-5, 7.9]]),
    pet("a6", "t5", "Bolt", "Cão", "Vira-lata", "Macho", "2018-06-25", true, "Caramelo", "Dipirona", [[-340, 18.1], [-200, 19.4], [-60, 20.2]]),
    pet("a7", "t6", "Luna", "Gato", "Siamês", "Fêmea", "2024-03-15", false, "Creme e marrom", "", [[-200, 2.1], [-100, 3.0], [-15, 3.4]]),
    pet("a8", "t7", "Paçoca", "Cão", "Dachshund", "Macho", "2017-09-12", true, "Marrom", "", [[-320, 9.8], [-170, 10.6], [-25, 11.2]]),
    pet("a9", "t8", "Frida", "Cão", "Buldogue Francês", "Fêmea", "2022-05-20", true, "Tigrado", "Picada de pulga", [[-260, 11.0], [-130, 11.6], [-8, 12.1]]),
    pet("a10", "t2", "Café", "Gato", "Sem raça definida", "Macho", "2021-12-01", true, "Preto", "", [[-240, 4.8], [-90, 5.1]]),
  ];

  const appointments: Appointment[] = [];
  let n = 0;
  const add = (day: number, vetId: string, start: string, petId: string, kind: string, status: AppointmentStatus) => {
    const info = appointmentKinds.find((k) => k.label === kind)!;
    appointments.push({ id: `c${++n}`, subjectId: petId, professionalId: vetId, date: daysFromToday(day), start, duration: info.duration, kind, status });
  };
  add(0, "v1", "09:00", "a1", "Consulta", "atendida");
  add(0, "v1", "09:30", "a3", "Retorno", "em_atendimento");
  add(0, "v1", "11:00", "a7", "Vacina", "confirmada");
  add(0, "v1", "14:00", "a4", "Castração (avaliação)", "agendada");
  add(0, "v1", "16:30", "a9", "Consulta", "agendada");
  add(0, "v2", "10:00", "a5", "Exames", "atendida");
  add(0, "v2", "10:30", "a6", "Consulta", "faltou");
  add(0, "v2", "13:00", "a8", "Consulta", "confirmada");
  add(0, "v2", "15:00", "a2", "Vacina", "agendada");

  const times = ["09:00", "10:30", "13:00", "14:30", "16:00", "17:30"];
  let r = 5;
  const rnd = (max: number) => {
    r = (r * 9301 + 49297) % 233280;
    return Math.floor((r / 233280) * max);
  };
  for (let day = -20; day <= 20; day++) {
    if (day === 0) continue;
    const weekday = fromIso(daysFromToday(day)).getDay();
    if (weekday === 0) continue;
    for (const vet of vets) {
      const count = weekday === 6 ? 1 : 1 + rnd(3);
      const used = new Set<number>();
      for (let k = 0; k < count; k++) {
        let slot = rnd(times.length);
        while (used.has(slot)) slot = (slot + 1) % times.length;
        used.add(slot);
        const kind = appointmentKinds[rnd(4)].label;
        const status: AppointmentStatus = day < 0 ? (rnd(25) === 0 ? "faltou" : "atendida") : day === 1 ? "agendada" : rnd(3) ? "agendada" : "confirmada";
        add(day, vet.id, times[slot], `a${1 + rnd(pets.length)}`, kind, status);
      }
    }
  }

  // Vacinas: algumas em dia, algumas vencendo e algumas atrasadas
  const vaccines: Vaccine[] = [];
  let v = 0;
  const vac = (petId: string, name: string, appliedDaysAgo: number, vetId = "v1") => {
    const date = daysFromToday(-appliedDaysAgo);
    vaccines.push({ id: `v${++v}`, petId, name, date, next: daysFromToday(365 - appliedDaysAgo), batch: `L${2400 + v * 17}`, vetId });
  };
  vac("a1", "V10 (polivalente)", 120);
  vac("a1", "Antirrábica", 350);
  vac("a1", "Gripe canina", 380);
  vac("a2", "V5 felina", 200);
  vac("a2", "Antirrábica", 200, "v2");
  vac("a3", "V10 (polivalente)", 372);
  vac("a3", "Antirrábica", 30);
  vac("a4", "V10 (polivalente)", 340);
  vac("a4", "Antirrábica", 340);
  vac("a4", "Giárdia", 90, "v2");
  vac("a5", "V5 felina", 400, "v2");
  vac("a5", "FeLV (leucemia felina)", 60, "v2");
  vac("a6", "V10 (polivalente)", 15);
  vac("a6", "Antirrábica", 15);
  vac("a7", "V5 felina", 355);
  vac("a8", "V10 (polivalente)", 410);
  vac("a8", "Antirrábica", 180);
  vac("a9", "V10 (polivalente)", 250);
  vac("a9", "Gripe canina", 362, "v2");
  vac("a10", "V5 felina", 100);

  const records: MedicalRecord[] = [
    { id: "r1", petId: "a3", vetId: "v1", date: daysFromToday(-14), reason: "Coceira intensa e vermelhidão na barriga", exam: "Pele avermelhada no abdômen, sem pulgas. Temperatura normal.", diagnosis: "Dermatite alérgica alimentar (suspeita)", prescription: "Ração hipoalergênica por 8 semanas. Apoquel 5,4 mg, meio comprimido de 12 em 12 h por 7 dias.", weight: 7.1, temperature: 38.6 },
    { id: "r2", petId: "a3", vetId: "v1", date: daysFromToday(-200), reason: "Check-up anual", exam: "Sem alterações. Tártaro leve.", diagnosis: "Saudável", prescription: "Escovação diária. Retorno em 12 meses.", weight: 7.4 },
    { id: "r3", petId: "a1", vetId: "v1", date: daysFromToday(-10), reason: "Mancando da pata traseira direita", exam: "Dor à palpação do joelho direito, sem instabilidade.", diagnosis: "Distensão muscular", prescription: "Meloxicam 2 mg uma vez ao dia por 5 dias. Repouso de 10 dias.", weight: 33.4, temperature: 38.9 },
    { id: "r4", petId: "a6", vetId: "v2", date: daysFromToday(-60), reason: "Vômito há dois dias", exam: "Abdômen sensível, levemente desidratado.", diagnosis: "Gastroenterite", prescription: "Dieta leve por 3 dias. Ondansetrona 4 mg de 12 em 12 h. Soro oral.", weight: 20.2, temperature: 39.3 },
    { id: "r5", petId: "a5", vetId: "v2", date: daysFromToday(0), reason: "Exames de rotina (gato idoso)", exam: "Coleta de sangue e urina.", diagnosis: "Aguardando resultado", prescription: "Retorno quando os exames ficarem prontos.", weight: 7.9 },
    { id: "r6", petId: "a9", vetId: "v1", date: daysFromToday(-8), reason: "Respiração ruidosa ao dormir", exam: "Narinas estreitas, palato longo. Sem febre.", diagnosis: "Síndrome braquicefálica leve", prescription: "Controle de peso e evitar calor. Reavaliar em 6 meses.", weight: 12.1, temperature: 38.7 },
  ];

  return { tutors, pets, appointments, vaccines, records };
}

export const vetStore = createStore<VetState>("vet", 1, seed);

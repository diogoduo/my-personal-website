import { useMemo, useState } from "react";
import { Link, Route, Routes, useNavigate, useParams } from "react-router";
import { Bell, CalendarDays, Cat, Dog, LayoutDashboard, MessageCircle, PawPrint, Plus, Stethoscope, Syringe } from "lucide-react";
import Modal from "../shared/Modal";
import WhatsAppPreview from "../shared/WhatsAppPreview";
import { age, dateFull, dateShort, diffDays, matches, number, plural, todayIso } from "../shared/format";
import { useTitle } from "../shared/hooks";
import { newId, useStore } from "../shared/store";
import { lines } from "../shared/whatsapp";
import "@fontsource-variable/bricolage-grotesque";
import Shell from "../sistema/Shell";
import { NatureHeroArt, NatureSidebarArt } from "../sistema/art";
import { themeStyle, type ShellTheme } from "../sistema/theme";
import { img } from "../shared/img";
import Agenda from "../sistema/Agenda";
import AppointmentModal, { type Draft } from "../sistema/AppointmentModal";
import { byTime, endTime, nextStep, statusInfo, type AppointmentStatus } from "../sistema/appointments";
import { Badge, Button, Card, EmptyState, Field, PageHeader, SearchInput, Tabs, TableWrap, buttonClass, cx, inputClass, tdClass, thClass, toast } from "../sistema/ui";
import {
  addDays,
  appointmentKinds,
  latestVaccines,
  vaccineCatalog,
  vaccineState,
  vetStore,
  vets,
  type MedicalRecord,
  type Pet,
  type Species,
  type Vaccine,
  type VaccineState,
} from "./data";

// Identidade da clínica: verde de natureza, fundo creme e cantos bem redondos
const THEME: ShellTheme = {
  accent: "#3d7f45",
  accentStrong: "#2c6234",
  accentSoft: "#e7f1e1",
  ink: "#20301f",
  muted: "#66705e",
  bg: "#f4f1e8",
  line: "#e2dccb",
  card: "#fffdf8",
  radius: "1.25rem",
  font: "'Bricolage Grotesque Variable', system-ui, sans-serif",
  sidebar: {
    background: "#1f3b2a",
    ink: "#f4f1e8",
    muted: "#a9c2a4",
    line: "rgba(244, 241, 232, 0.14)",
    activeBg: "#c8e17f",
    activeInk: "#1f3b2a",
    hoverBg: "rgba(244, 241, 232, 0.08)",
    brandBg: "#c8e17f",
    brandInk: "#1f3b2a",
  },
};
const modalStyle = themeStyle(THEME);

const vaccineBadge: Record<VaccineState, { label: string; tone: "green" | "amber" | "red" }> = {
  em_dia: { label: "Em dia", tone: "green" },
  vence_logo: { label: "Vence em breve", tone: "amber" },
  atrasada: { label: "Atrasada", tone: "red" },
};

const vetName = (id: string) => vets.find((v) => v.id === id)?.name ?? "";

function PetIcon({ species, className = "size-5" }: { species: Species; className?: string }) {
  const Icon = species === "Gato" ? Cat : Dog;
  return <Icon className={className} aria-hidden="true" />;
}

function PetBadge({ pet, size = "md" }: { pet: Pet; size?: "md" | "lg" }) {
  return (
    <span
      aria-hidden="true"
      className={cx("grid shrink-0 place-items-center rounded-2xl", size === "lg" ? "size-16" : "size-10", pet.species === "Gato" ? "bg-violet-100 text-violet-700" : "bg-amber-100 text-amber-800")}
    >
      <PetIcon species={pet.species} className={size === "lg" ? "size-8" : "size-5"} />
    </span>
  );
}

const setStatus = (id: string, status: AppointmentStatus) =>
  vetStore.set((s) => ({ ...s, appointments: s.appointments.map((a) => (a.id === id ? { ...a, status } : a)) }));

function reminderText(pet: Pet, tutorName: string, vaccines: Vaccine[]) {
  return lines(
    `Olá, ${tutorName.split(" ")[0]}! Aqui é da Patas & Pelos.`,
    vaccines.length === 1
      ? `A vacina ${vaccines[0].name} do ${pet.name} ${vaccineState(vaccines[0]) === "atrasada" ? "venceu" : "vence"} em ${dateFull(vaccines[0].next)}.`
      : `Algumas vacinas do ${pet.name} estão para vencer: ${vaccines.map((v) => v.name).join(", ")}.`,
    "Quer agendar a aplicação? É só responder com o melhor dia.",
  );
}

// ---------------------------------------------------------------

function Painel() {
  useTitle("Painel | Patas & Pelos");
  const state = useStore(vetStore);
  const today = todayIso();
  const [reminder, setReminder] = useState<string | null>(null);

  const todays = state.appointments.filter((a) => a.date === today).sort(byTime);
  const due = latestVaccines(state.vaccines).filter((v) => vaccineState(v) !== "em_dia").sort((a, b) => a.next.localeCompare(b.next));
  const petOf = (id: string) => state.pets.find((p) => p.id === id)!;
  const tutorOf = (pet: Pet) => state.tutors.find((t) => t.id === pet.tutorId)!;
  const next = todays.find((a) => ["agendada", "confirmada"].includes(a.status));

  return (
    <>
      <section className="relative overflow-hidden rounded-[1.75rem] bg-[#1f3b2a] text-[#f4f1e8] sm:grid sm:grid-cols-[1.15fr_1fr]">
        <NatureHeroArt />
        <div className="relative px-6 py-7 sm:px-8 sm:py-9">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#c8e17f] px-3 py-1 text-xs font-bold text-[#1f3b2a]">
            <PawPrint className="size-3.5" aria-hidden="true" />
            Cuidamos de quem você ama
          </p>
          <h1 className="mt-4 text-[1.85rem] leading-[1.1] font-extrabold tracking-tight sm:text-4xl">Bom atendimento, Dra. Renata</h1>
          <p className="mt-2 text-[#c9d8c3]">{plural(todays.length, "atendimento", "atendimentos")} na agenda de hoje, {plural(todays.filter((a) => a.status === "atendida").length, "já concluído", "já concluídos")}.</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/vet/agenda" className="inline-flex items-center gap-2 rounded-full bg-[#c8e17f] px-5 py-2.5 text-[15px] font-bold text-[#1f3b2a] hover:bg-[#d6ec95]">
              <CalendarDays className="size-4" aria-hidden="true" />
              Abrir agenda
            </Link>
            {next && (
              <Link to={`/vet/pacientes/${next.subjectId}`} className="inline-flex items-center gap-2.5 rounded-full bg-white/10 py-1.5 pr-4 pl-1.5 text-sm ring-1 ring-white/15 hover:bg-white/15">
                <span className="grid size-8 place-items-center rounded-full bg-[#f4f1e8] text-[#1f3b2a]"><PetIcon species={petOf(next.subjectId).species} className="size-4" /></span>
                <span><span className="text-[#c9d8c3]">Próximo:</span> <strong>{petOf(next.subjectId).name}</strong> às {next.start}</span>
              </Link>
            )}
          </div>
        </div>
        <div className="relative hidden sm:block">
          <img src={img("vet/capa.webp")} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#1f3b2a_0%,rgba(31,59,42,0.25)_35%,transparent_70%)]" />
        </div>
      </section>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Atendimentos hoje", value: todays.length, hint: `${todays.filter((a) => a.status === "atendida").length} concluídos`, icon: Stethoscope, tint: "bg-[#e7f1e1] text-[#2c6234]" },
          { label: "Pacientes", value: state.pets.length, hint: plural(state.tutors.length, "tutor", "tutores"), icon: PawPrint, tint: "bg-[#f6ead2] text-[#8a5a12]" },
          { label: "Vacinas atrasadas", value: due.filter((v) => vaccineState(v) === "atrasada").length, hint: "Avise o tutor", icon: Syringe, tint: "bg-[#fbe3da] text-[#a23a1c]" },
          { label: "Vencem em 30 dias", value: due.filter((v) => vaccineState(v) === "vence_logo").length, hint: "Lembretes para enviar", icon: Bell, tint: "bg-[#ece6f6] text-[#5b3f91]" },
        ].map((kpi) => (
          <div key={kpi.label} className="flex items-center gap-4 rounded-(--radius) border border-(--line) bg-(--card) px-4 py-4">
            <span className={cx("grid size-12 shrink-0 place-items-center rounded-2xl", kpi.tint)}>
              <kpi.icon className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm leading-tight text-(--muted)">{kpi.label}</p>
              <p className="tabular text-2xl font-extrabold tracking-tight">{kpi.value}</p>
              <p className="truncate text-xs text-(--muted)">{kpi.hint}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 *:min-w-0 xl:grid-cols-[1.5fr_1fr]">
        <Card title="Agenda de hoje" bodyClass="p-0">
          <ul className="divide-y divide-(--line)">
            {todays.map((a) => {
              const pet = petOf(a.subjectId);
              const step = nextStep[a.status];
              return (
                <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                  <span className="tabular w-24 shrink-0 text-sm font-semibold">{a.start}–{endTime(a)}</span>
                  <PetBadge pet={pet} />
                  <div className="min-w-0 flex-1">
                    <Link to={`/vet/pacientes/${pet.id}`} className="font-semibold hover:underline">{pet.name}</Link>
                    <p className="text-sm text-(--muted)">{a.kind}, {tutorOf(pet).name}</p>
                  </div>
                  <Badge tone={statusInfo[a.status].tone}>{statusInfo[a.status].label}</Badge>
                  {step && (
                    <Button size="sm" variant="secondary" onClick={() => { setStatus(a.id, step.to); toast(`${pet.name}: ${statusInfo[step.to].label.toLowerCase()}`); }}>
                      {step.label}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        <Card title="Vacinas para avisar" bodyClass="p-0" actions={<Link to="/vet/vacinas" className="text-sm font-semibold text-(--accent-strong) hover:underline">Ver todas</Link>}>
          <ul className="divide-y divide-(--line)">
            {due.slice(0, 6).map((v) => {
              const pet = petOf(v.petId);
              const state2 = vaccineState(v);
              return (
                <li key={v.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{pet.name} <span className="font-normal text-(--muted)">{v.name}</span></p>
                    <p className={cx("text-sm", state2 === "atrasada" ? "text-red-700" : "text-amber-700")}>
                      {state2 === "atrasada" ? `Venceu há ${-diffDays(todayIso(), v.next)} dias` : `Vence em ${diffDays(todayIso(), v.next)} dias`}
                    </p>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => setReminder(reminderText(pet, tutorOf(pet).name, [v]))}>
                    <MessageCircle className="size-4" aria-hidden="true" />
                    Avisar
                  </Button>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
      {reminder && <WhatsAppPreview open business="o tutor" message={reminder} title="Lembrete de vacina" onClose={() => { setReminder(null); toast("Lembrete pronto para enviar"); }} />}
    </>
  );
}

function AgendaPage() {
  useTitle("Agenda | Patas & Pelos");
  const state = useStore(vetStore);
  const [date, setDate] = useState(todayIso());
  const [view, setView] = useState<"dia" | "semana">("dia");
  const [editing, setEditing] = useState<Partial<Draft> | null>(null);
  const petName = (id: string) => state.pets.find((p) => p.id === id)?.name ?? "Pet";
  const subjects = useMemo(
    () => state.pets.map((p) => ({ id: p.id, label: `${p.name} (${state.tutors.find((t) => t.id === p.tutorId)?.name})` })).sort((a, b) => a.label.localeCompare(b.label)),
    [state.pets, state.tutors],
  );

  return (
    <>
      <PageHeader title="Agenda" subtitle="Consultas, vacinas e retornos das duas veterinárias." actions={<Button onClick={() => setEditing({ date })}><Plus className="size-4" aria-hidden="true" />Novo agendamento</Button>} />
      <Agenda
        appointments={state.appointments}
        professionals={vets}
        subjectName={petName}
        date={date}
        onDate={setDate}
        view={view}
        onView={setView}
        onSlot={(d, time, professionalId) => setEditing({ date: d, start: time, professionalId })}
        onOpen={(a) => setEditing({ ...a, notes: a.notes ?? "" })}
      />
      <AppointmentModal
        open={!!editing}
        initial={editing}
        onClose={() => setEditing(null)}
        appointments={state.appointments}
        professionals={vets}
        subjects={subjects}
        subjectLabel="Paciente"
        professionalLabel="Veterinário"
        kinds={appointmentKinds}
        style={modalStyle}
        onSave={(a) => {
          vetStore.set((s) => ({ ...s, appointments: s.appointments.some((x) => x.id === a.id) ? s.appointments.map((x) => (x.id === a.id ? a : x)) : [...s.appointments, a] }));
          toast(editing?.id ? "Agendamento atualizado" : `${petName(a.subjectId)}: ${a.kind.toLowerCase()} em ${dateShort(a.date)} às ${a.start}`);
          setEditing(null);
        }}
        onDelete={(id) => {
          vetStore.set((s) => ({ ...s, appointments: s.appointments.filter((x) => x.id !== id) }));
          toast("Agendamento excluído");
          setEditing(null);
        }}
      />
    </>
  );
}

// ---------------------------------------------------------------

function NewPetModal({ onClose }: { onClose: () => void }) {
  const state = useStore(vetStore);
  const navigate = useNavigate();
  const [tutorMode, setTutorMode] = useState<"existente" | "novo">("existente");
  const [form, setForm] = useState({ tutorId: "", tutorName: "", tutorPhone: "", name: "", species: "Cão" as Species, breed: "", sex: "Macho" as Pet["sex"], birth: "", weight: "" });
  const [tried, setTried] = useState(false);
  const errors = {
    tutor: tutorMode === "existente" ? (!form.tutorId ? "Escolha o tutor." : "") : !form.tutorName.trim() || form.tutorPhone.replace(/\D/g, "").length < 10 ? "Nome e celular do tutor." : "",
    name: !form.name.trim() ? "Nome do pet." : "",
    birth: !form.birth ? "Data de nascimento (aproximada serve)." : "",
  };
  const set = (key: keyof typeof form, value: string) => setForm({ ...form, [key]: value });

  const save = () => {
    setTried(true);
    if (Object.values(errors).some(Boolean)) return;
    const tutorId = tutorMode === "existente" ? form.tutorId : newId("t");
    const pet: Pet = {
      id: newId("a"), tutorId, name: form.name.trim(), species: form.species, breed: form.breed.trim() || "Sem raça definida", sex: form.sex,
      birth: form.birth, neutered: false, coat: "", allergies: "",
      weights: Number(form.weight.replace(",", ".")) ? [{ date: todayIso(), kg: Number(form.weight.replace(",", ".")) }] : [],
    };
    vetStore.set((s) => ({
      ...s,
      tutors: tutorMode === "novo" ? [...s.tutors, { id: tutorId, name: form.tutorName.trim(), phone: form.tutorPhone, email: "", address: "" }] : s.tutors,
      pets: [...s.pets, pet],
    }));
    toast(`${pet.name} cadastrado`);
    onClose();
    navigate(`/vet/pacientes/${pet.id}`);
  };

  return (
    <Modal open onClose={onClose} title="Novo paciente" width="36rem" style={modalStyle}
      footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={save}>Cadastrar</Button></div>}>
      <fieldset>
        <legend className="text-sm font-semibold">Tutor</legend>
        <div className="mt-2 flex gap-1" role="group" aria-label="Tutor">
          {(["existente", "novo"] as const).map((m) => (
            <button key={m} type="button" aria-pressed={tutorMode === m} onClick={() => setTutorMode(m)} className="rounded-lg border border-(--line) px-3 py-1.5 text-sm aria-pressed:border-(--accent) aria-pressed:bg-(--accent) aria-pressed:text-white">
              {m === "existente" ? "Já é cliente" : "Tutor novo"}
            </button>
          ))}
        </div>
        {tutorMode === "existente" ? (
          <Field label="Tutor" className="mt-3" error={tried && errors.tutor}>
            <select value={form.tutorId} onChange={(e) => set("tutorId", e.target.value)} className={inputClass}>
              <option value="">Selecione</option>
              {state.tutors.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Nome do tutor" error={tried && errors.tutor}><input value={form.tutorName} onChange={(e) => set("tutorName", e.target.value)} className={inputClass} /></Field>
            <Field label="Celular"><input inputMode="tel" value={form.tutorPhone} placeholder="(11) 90000-0000" onChange={(e) => set("tutorPhone", e.target.value)} className={inputClass} /></Field>
          </div>
        )}
      </fieldset>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Field label="Nome do pet" error={tried && errors.name}><input value={form.name} onChange={(e) => set("name", e.target.value)} className={inputClass} /></Field>
        <Field label="Espécie">
          <select value={form.species} onChange={(e) => set("species", e.target.value)} className={inputClass}><option>Cão</option><option>Gato</option></select>
        </Field>
        <Field label="Raça"><input value={form.breed} placeholder="Sem raça definida" onChange={(e) => set("breed", e.target.value)} className={inputClass} /></Field>
        <Field label="Sexo">
          <select value={form.sex} onChange={(e) => set("sex", e.target.value)} className={inputClass}><option>Macho</option><option>Fêmea</option></select>
        </Field>
        <Field label="Nascimento" error={tried && errors.birth}><input type="date" value={form.birth} onChange={(e) => set("birth", e.target.value)} className={inputClass} /></Field>
        <Field label="Peso (kg)"><input inputMode="decimal" value={form.weight} onChange={(e) => set("weight", e.target.value)} className={inputClass} /></Field>
      </div>
    </Modal>
  );
}

function Pacientes() {
  useTitle("Pacientes | Patas & Pelos");
  const state = useStore(vetStore);
  const [query, setQuery] = useState("");
  const [species, setSpecies] = useState<"Todos" | Species>("Todos");
  const [creating, setCreating] = useState(false);
  const latest = latestVaccines(state.vaccines);

  const list = state.pets
    .filter((p) => species === "Todos" || p.species === species)
    .filter((p) => matches(query, p.name, p.breed, state.tutors.find((t) => t.id === p.tutorId)?.name))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <PageHeader title="Pacientes" subtitle={plural(state.pets.length, "pet", "pets")} actions={<Button onClick={() => setCreating(true)}><Plus className="size-4" aria-hidden="true" />Novo paciente</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Nome do pet, raça ou tutor" label="Buscar paciente" />
        <div className="flex gap-1" role="group" aria-label="Espécie">
          {(["Todos", "Cão", "Gato"] as const).map((s) => (
            <button key={s} type="button" aria-pressed={species === s} onClick={() => setSpecies(s)} className="rounded-full border border-(--line) bg-white px-4 py-2 text-sm font-medium aria-pressed:border-(--accent) aria-pressed:bg-(--accent) aria-pressed:text-white">
              {s === "Todos" ? "Todos" : s === "Cão" ? "Cães" : "Gatos"}
            </button>
          ))}
        </div>
      </div>
      {list.length ? (
        <ul className="grid gap-3 *:min-w-0 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((pet) => {
            const tutor = state.tutors.find((t) => t.id === pet.tutorId);
            const late = latest.filter((v) => v.petId === pet.id && vaccineState(v) === "atrasada").length;
            return (
              <li key={pet.id}>
                <Link to={`/vet/pacientes/${pet.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-(--line) bg-white p-4 hover:border-(--accent)">
                  <PetBadge pet={pet} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{pet.name} <span className="font-normal text-(--muted)">{pet.breed}</span></p>
                    <p className="truncate text-sm text-(--muted)">{age(pet.birth)}, tutor {tutor?.name}</p>
                  </div>
                  {late > 0 && <Badge tone="red">{plural(late, "vacina atrasada", "vacinas atrasadas")}</Badge>}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon={<PawPrint className="size-8" aria-hidden="true" />} title={`Nenhum pet com “${query}”`} action={<Button onClick={() => setCreating(true)}>Cadastrar paciente</Button>} />
      )}
      {creating && <NewPetModal onClose={() => setCreating(false)} />}
    </>
  );
}

// ---------------------------------------------------------------

function WeightChart({ pet }: { pet: Pet }) {
  const points = pet.weights;
  if (points.length < 2) return <p className="text-sm text-(--muted)">Registre o peso em mais atendimentos para ver a curva.</p>;
  const W = 560, H = 180, P = 28;
  const min = Math.min(...points.map((p) => p.kg)) * 0.95;
  const max = Math.max(...points.map((p) => p.kg)) * 1.05;
  const x = (i: number) => P + (i / (points.length - 1)) * (W - P * 2);
  const y = (kg: number) => H - P - ((kg - min) / (max - min)) * (H - P * 2);
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i)} ${y(p.kg)}`).join(" ");
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Peso de ${pet.name}: ${points.map((p) => `${number(p.kg, 1)} kg em ${dateShort(p.date)}`).join(", ")}`}>
        <line x1={P} x2={W - P} y1={H - P} y2={H - P} stroke="#e3e6eb" />
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={p.date}>
            <circle cx={x(i)} cy={y(p.kg)} r="4.5" fill="white" stroke="var(--accent)" strokeWidth="2.5" />
            <text x={x(i)} y={y(p.kg) - 10} textAnchor="middle" fontSize="12" fontWeight="600" fill="#1d2430">{number(p.kg, 1)}</text>
            <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#5b6574">{dateShort(p.date)}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}

function RecordModal({ pet, onClose }: { pet: Pet; onClose: () => void }) {
  const [form, setForm] = useState({ vetId: "v1", reason: "", exam: "", diagnosis: "", prescription: "", weight: "", temperature: "" });
  const [tried, setTried] = useState(false);
  const missing = !form.reason.trim() || !form.diagnosis.trim();
  const set = (key: keyof typeof form, value: string) => setForm({ ...form, [key]: value });
  const num = (v: string) => Number(v.replace(",", ".")) || undefined;

  return (
    <Modal open onClose={onClose} title={`Novo atendimento: ${pet.name}`} width="40rem" style={modalStyle}
      footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button onClick={() => {
          setTried(true);
          if (missing) return;
          const record: MedicalRecord = { id: newId("r"), petId: pet.id, vetId: form.vetId, date: todayIso(), reason: form.reason.trim(), exam: form.exam.trim(), diagnosis: form.diagnosis.trim(), prescription: form.prescription.trim(), weight: num(form.weight), temperature: num(form.temperature) };
          vetStore.set((s) => ({
            ...s,
            records: [record, ...s.records],
            pets: record.weight ? s.pets.map((p) => (p.id === pet.id ? { ...p, weights: [...p.weights.filter((w) => w.date !== todayIso()), { date: todayIso(), kg: record.weight! }] } : p)) : s.pets,
          }));
          toast("Atendimento salvo no prontuário");
          onClose();
        }}>Salvar no prontuário</Button></div>}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Veterinário"><select value={form.vetId} onChange={(e) => set("vetId", e.target.value)} className={inputClass}>{vets.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></Field>
        <Field label="Peso (kg)"><input inputMode="decimal" value={form.weight} onChange={(e) => set("weight", e.target.value)} className={inputClass} /></Field>
        <Field label="Temperatura (°C)"><input inputMode="decimal" value={form.temperature} onChange={(e) => set("temperature", e.target.value)} className={inputClass} /></Field>
        <Field label="Motivo da consulta" className="sm:col-span-3" error={tried && !form.reason.trim() && "Conte o motivo da consulta."}><input data-autofocus value={form.reason} onChange={(e) => set("reason", e.target.value)} className={inputClass} /></Field>
        <Field label="Exame físico" className="sm:col-span-3"><textarea rows={2} value={form.exam} onChange={(e) => set("exam", e.target.value)} className={`${inputClass} resize-none`} /></Field>
        <Field label="Diagnóstico" className="sm:col-span-3" error={tried && !form.diagnosis.trim() && "Informe o diagnóstico (ou a suspeita)."}><input value={form.diagnosis} onChange={(e) => set("diagnosis", e.target.value)} className={inputClass} /></Field>
        <Field label="Receita e orientações" className="sm:col-span-3"><textarea rows={3} value={form.prescription} onChange={(e) => set("prescription", e.target.value)} className={`${inputClass} resize-none`} /></Field>
      </div>
    </Modal>
  );
}

function VaccineModal({ pet, onClose }: { pet: Pet; onClose: () => void }) {
  const options = vaccineCatalog.filter((v) => v.species.includes(pet.species));
  const [name, setName] = useState(options[0].name);
  const [date, setDate] = useState(todayIso());
  const [batch, setBatch] = useState("");
  const interval = options.find((o) => o.name === name)?.interval ?? 365;

  return (
    <Modal open onClose={onClose} title={`Aplicar vacina: ${pet.name}`} style={modalStyle}
      footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button onClick={() => {
          vetStore.set((s) => ({ ...s, vaccines: [...s.vaccines, { id: newId("v"), petId: pet.id, name, date, next: addDays(date, interval), batch: batch.trim() || "—", vetId: "v1" }] }));
          toast(`${name} registrada. Próxima dose em ${dateFull(addDays(date, interval))}`);
          onClose();
        }}>Registrar</Button></div>}>
      <div className="grid gap-4">
        <Field label="Vacina"><select value={name} onChange={(e) => setName(e.target.value)} className={inputClass}>{options.map((o) => <option key={o.name}>{o.name}</option>)}</select></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Aplicada em"><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} /></Field>
          <Field label="Lote"><input value={batch} onChange={(e) => setBatch(e.target.value)} className={inputClass} /></Field>
        </div>
        <p className="rounded-lg bg-(--accent-soft) px-3 py-2 text-sm">Próxima dose: <strong>{dateFull(addDays(date, interval))}</strong></p>
      </div>
    </Modal>
  );
}

function PetPage() {
  const { id = "" } = useParams();
  const state = useStore(vetStore);
  const pet = state.pets.find((p) => p.id === id);
  const [tab, setTab] = useState<"prontuario" | "vacinas" | "peso" | "dados">("prontuario");
  const [recordOpen, setRecordOpen] = useState(false);
  const [vaccineOpen, setVaccineOpen] = useState(false);
  const [reminder, setReminder] = useState<string | null>(null);
  useTitle(pet ? `${pet.name} | Patas & Pelos` : "Paciente");

  if (!pet) return <EmptyState title="Paciente não encontrado" action={<Link to="/vet/pacientes" className={buttonClass()}>Ver pacientes</Link>} />;

  const tutor = state.tutors.find((t) => t.id === pet.tutorId)!;
  const records = state.records.filter((r) => r.petId === pet.id).sort((a, b) => b.date.localeCompare(a.date));
  const vaccines = state.vaccines.filter((v) => v.petId === pet.id).sort((a, b) => b.date.localeCompare(a.date));
  const latest = latestVaccines(vaccines);
  const lastWeight = pet.weights[pet.weights.length - 1];

  return (
    <>
      <Link to="/vet/pacientes" className="text-sm font-semibold text-(--accent-strong) hover:underline">Pacientes</Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center gap-4">
        <PetBadge pet={pet} size="lg" />
        <div className="mr-auto">
          <h1 className="text-2xl font-bold tracking-tight">{pet.name}</h1>
          <p className="text-(--muted)">{pet.species}, {pet.breed}, {pet.sex.toLowerCase()}{pet.neutered ? " castrado" : ""}, {age(pet.birth)}{lastWeight ? `, ${number(lastWeight.kg, 1)} kg` : ""}</p>
          <p className="text-sm text-(--muted)">Tutor: <strong className="text-(--ink)">{tutor.name}</strong>, {tutor.phone}</p>
        </div>
        <Button variant="secondary" onClick={() => setVaccineOpen(true)}><Syringe className="size-4" aria-hidden="true" />Aplicar vacina</Button>
        <Button onClick={() => setRecordOpen(true)}><Stethoscope className="size-4" aria-hidden="true" />Novo atendimento</Button>
      </div>
      {pet.allergies && <p className="mb-5 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-800">Alergia: {pet.allergies}</p>}

      <Tabs label="Ficha do pet" value={tab} onChange={setTab} tabs={[
        { id: "prontuario", label: `Prontuário (${records.length})` },
        { id: "vacinas", label: "Vacinas" },
        { id: "peso", label: "Peso" },
        { id: "dados", label: "Dados" },
      ]} />

      <div className="mt-5">
        {tab === "prontuario" && (records.length ? (
          <ol className="relative space-y-4 border-l-2 border-(--line) pl-6">
            {records.map((r) => (
              <li key={r.id} className="relative">
                <span className="absolute top-5 -left-[33px] size-4 rounded-full border-4 border-(--bg) bg-(--accent)" aria-hidden="true" />
                <article className="rounded-xl border border-(--line) bg-white p-5">
                  <header className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold">{r.reason}</h3>
                    <p className="text-sm text-(--muted)">{dateFull(r.date)}, {vetName(r.vetId)}</p>
                  </header>
                  <dl className="mt-3 grid gap-3 text-[15px] sm:grid-cols-2">
                    {r.exam && <div><dt className="text-sm text-(--muted)">Exame físico</dt><dd>{r.exam}</dd></div>}
                    <div><dt className="text-sm text-(--muted)">Diagnóstico</dt><dd className="font-medium">{r.diagnosis}</dd></div>
                    {r.prescription && <div className="sm:col-span-2"><dt className="text-sm text-(--muted)">Receita e orientações</dt><dd>{r.prescription}</dd></div>}
                  </dl>
                  {(r.weight || r.temperature) && (
                    <p className="mt-3 flex gap-4 text-sm text-(--muted)">
                      {r.weight && <span>Peso {number(r.weight, 1)} kg</span>}
                      {r.temperature && <span>Temperatura {number(r.temperature, 1)} °C</span>}
                    </p>
                  )}
                </article>
              </li>
            ))}
          </ol>
        ) : <EmptyState title="Prontuário vazio" text="Registre o primeiro atendimento deste paciente." action={<Button onClick={() => setRecordOpen(true)}>Novo atendimento</Button>} />)}

        {tab === "vacinas" && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((v) => {
                const st = vaccineState(v);
                return (
                  <div key={v.id} className={cx("rounded-xl border bg-white p-4", st === "atrasada" ? "border-red-200" : st === "vence_logo" ? "border-amber-200" : "border-(--line)")}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold">{v.name}</p>
                      <Badge tone={vaccineBadge[st].tone}>{vaccineBadge[st].label}</Badge>
                    </div>
                    <p className="mt-2 text-sm text-(--muted)">Última dose em {dateFull(v.date)}</p>
                    <p className="text-sm">Próxima: <strong>{dateFull(v.next)}</strong></p>
                  </div>
                );
              })}
            </div>
            {latest.some((v) => vaccineState(v) !== "em_dia") && (
              <Button variant="secondary" onClick={() => setReminder(reminderText(pet, tutor.name, latest.filter((v) => vaccineState(v) !== "em_dia")))}>
                <MessageCircle className="size-4" aria-hidden="true" />
                Lembrar o tutor
              </Button>
            )}
            <Card title="Histórico de doses" bodyClass="p-0">
              <TableWrap>
                <table className="w-full min-w-[32rem] text-[15px]">
                  <thead><tr><th className={thClass}>Vacina</th><th className={thClass}>Aplicada</th><th className={thClass}>Lote</th><th className={thClass}>Veterinário</th></tr></thead>
                  <tbody>
                    {vaccines.map((v) => (
                      <tr key={v.id}><td className={tdClass}>{v.name}</td><td className={tdClass}>{dateFull(v.date)}</td><td className={`${tdClass} tabular`}>{v.batch}</td><td className={tdClass}>{vetName(v.vetId)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            </Card>
          </div>
        )}

        {tab === "peso" && <Card title="Peso ao longo do tempo"><WeightChart pet={pet} /></Card>}

        {tab === "dados" && (
          <Card title="Dados">
            <dl className="grid gap-4 sm:grid-cols-2">
              {[["Nascimento", dateFull(pet.birth)], ["Pelagem", pet.coat || "—"], ["Castrado", pet.neutered ? "Sim" : "Não"], ["Alergias", pet.allergies || "Nenhuma conhecida"], ["Tutor", tutor.name], ["Endereço", tutor.address || "—"], ["Celular", tutor.phone], ["E-mail", tutor.email || "—"]].map(([k, v]) => (
                <div key={k}><dt className="text-sm text-(--muted)">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
          </Card>
        )}
      </div>

      {recordOpen && <RecordModal pet={pet} onClose={() => setRecordOpen(false)} />}
      {vaccineOpen && <VaccineModal pet={pet} onClose={() => setVaccineOpen(false)} />}
      {reminder && <WhatsAppPreview open business={tutor.name} message={reminder} title="Lembrete de vacina" onClose={() => setReminder(null)} />}
    </>
  );
}

// ---------------------------------------------------------------

function Vacinas() {
  useTitle("Vacinas | Patas & Pelos");
  const state = useStore(vetStore);
  const [filter, setFilter] = useState<VaccineState | "todas">("atrasada");
  const [reminder, setReminder] = useState<{ text: string; tutor: string } | null>(null);
  const list = latestVaccines(state.vaccines)
    .filter((v) => filter === "todas" || vaccineState(v) === filter)
    .sort((a, b) => a.next.localeCompare(b.next));

  return (
    <>
      <PageHeader title="Vacinas" subtitle="A última dose de cada vacina, de todos os pacientes." />
      <div className="mb-4 flex flex-wrap gap-1" role="group" aria-label="Filtrar vacinas">
        {(["atrasada", "vence_logo", "em_dia", "todas"] as const).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className="rounded-full border border-(--line) bg-white px-4 py-1.5 text-sm font-medium aria-pressed:border-(--accent) aria-pressed:bg-(--accent) aria-pressed:text-white">
            {f === "todas" ? "Todas" : vaccineBadge[f].label}
          </button>
        ))}
      </div>
      <Card bodyClass="p-0">
        {list.length ? (
          <TableWrap>
            <table className="w-full min-w-[40rem] text-[15px]">
              <thead><tr><th className={thClass}>Paciente</th><th className={thClass}>Vacina</th><th className={thClass}>Próxima dose</th><th className={thClass}>Situação</th><th className={thClass}><span className="sr-only">Avisar</span></th></tr></thead>
              <tbody>
                {list.map((v) => {
                  const pet = state.pets.find((p) => p.id === v.petId)!;
                  const tutor = state.tutors.find((t) => t.id === pet.tutorId)!;
                  const st = vaccineState(v);
                  return (
                    <tr key={v.id}>
                      <td className={tdClass}><Link to={`/vet/pacientes/${pet.id}`} className="font-semibold hover:underline">{pet.name}</Link><span className="block text-sm text-(--muted)">{tutor.name}</span></td>
                      <td className={tdClass}>{v.name}</td>
                      <td className={`${tdClass} whitespace-nowrap`}>{dateFull(v.next)}</td>
                      <td className={tdClass}><Badge tone={vaccineBadge[st].tone}>{vaccineBadge[st].label}</Badge></td>
                      <td className={`${tdClass} text-right`}>
                        {st !== "em_dia" && (
                          <Button size="sm" variant="secondary" onClick={() => setReminder({ text: reminderText(pet, tutor.name, [v]), tutor: tutor.name })}>
                            <MessageCircle className="size-4" aria-hidden="true" />Avisar
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableWrap>
        ) : <div className="p-5"><EmptyState title="Nenhuma vacina nessa situação" /></div>}
      </Card>
      {reminder && <WhatsAppPreview open business={reminder.tutor} message={reminder.text} title="Lembrete de vacina" onClose={() => setReminder(null)} />}
    </>
  );
}

export default function Vet() {
  const state = useStore(vetStore);
  const late = latestVaccines(state.vaccines).filter((v) => vaccineState(v) === "atrasada").length;
  const today = state.appointments.filter((a) => a.date === todayIso()).length;

  return (
    <Shell
      brand="Patas & Pelos"
      brandShort="PP"
      brandIcon={<PawPrint className="size-5" />}
      tagline="Clínica veterinária"
      theme={THEME}
      sidebarArt={<NatureSidebarArt />}
      user={{ name: "Dra. Renata Lopes", role: "Médica-veterinária" }}
      onReset={() => { vetStore.reset(); toast("Dados de exemplo restaurados"); }}
      nav={[
        { to: "/vet", label: "Painel", icon: LayoutDashboard, end: true },
        { to: "/vet/agenda", label: "Agenda", icon: CalendarDays, badge: today },
        { to: "/vet/pacientes", label: "Pacientes", icon: PawPrint },
        { to: "/vet/vacinas", label: "Vacinas", icon: Syringe, badge: late },
      ]}
    >
      <Routes>
        <Route index element={<Painel />} />
        <Route path="agenda" element={<AgendaPage />} />
        <Route path="pacientes" element={<Pacientes />} />
        <Route path="pacientes/:id" element={<PetPage />} />
        <Route path="vacinas" element={<Vacinas />} />
      </Routes>
    </Shell>
  );
}

import { useMemo, useState } from "react";
import { Link, Route, Routes, useNavigate, useParams, useSearchParams } from "react-router";
import { BadgeCheck, CalendarDays, ClipboardList, LayoutDashboard, MessageCircle, Plus, Trash2, UserPlus, UserX, Users } from "lucide-react";
import Modal from "../shared/Modal";
import WhatsAppPreview from "../shared/WhatsAppPreview";
import { age, dateFull, dateShort, daysFromToday, matches, money, plural, todayIso } from "../shared/format";
import { useTitle } from "../shared/hooks";
import { newId, useStore } from "../shared/store";
import { lines } from "../shared/whatsapp";
import "@fontsource-variable/plus-jakarta-sans";
import Shell from "../sistema/Shell";
import { ClinicHeroArt, ClinicSidebarArt, ToothIcon } from "../sistema/art";
import { themeStyle, type ShellTheme } from "../sistema/theme";
import Agenda from "../sistema/Agenda";
import AppointmentModal, { type Draft } from "../sistema/AppointmentModal";
import { byTime, endTime, nextStep, statusInfo, type AppointmentStatus } from "../sistema/appointments";
import { Avatar, Badge, Button, Card, EmptyState, Field, PageHeader, SearchInput, Stat, Tabs, TableWrap, buttonClass, inputClass, tdClass, thClass, toast } from "../sistema/ui";
import {
  appointmentKinds,
  budgetTotal,
  clinic,
  dentists,
  itemsFromOdontogram,
  odontoStore,
  procedureName,
  procedures,
  type Budget,
  type BudgetStatus,
  type Patient,
} from "./data";
import Odontograma from "./Odontograma";

// Identidade da clínica: tudo puxado para o azul, com o menu em degradê
const THEME: ShellTheme = {
  accent: "#1f6fe5",
  accentStrong: "#1557c0",
  accentSoft: "#e4eefd",
  ink: "#0e2240",
  muted: "#55698a",
  bg: "#eef4fc",
  line: "#d9e4f3",
  card: "#ffffff",
  radius: "1rem",
  font: "'Plus Jakarta Sans Variable', system-ui, sans-serif",
  sidebar: {
    background: "linear-gradient(180deg, #0b3477 0%, #134fae 55%, #1f6fe5 100%)",
    ink: "#ffffff",
    muted: "#bcd3f6",
    line: "rgba(255, 255, 255, 0.16)",
    activeBg: "#ffffff",
    activeInk: "#1557c0",
    hoverBg: "rgba(255, 255, 255, 0.12)",
    brandBg: "#ffffff",
    brandInk: "#1557c0",
  },
};
const modalStyle = themeStyle(THEME);

const budgetTone: Record<BudgetStatus, "amber" | "green" | "red"> = { aberto: "amber", aprovado: "green", recusado: "red" };
const budgetLabel: Record<BudgetStatus, string> = { aberto: "Aguardando resposta", aprovado: "Aprovado", recusado: "Recusado" };

const dentistOf = (id: string) => dentists.find((d) => d.id === id);

function usePatientName() {
  const { patients } = useStore(odontoStore);
  return (id: string) => patients.find((p) => p.id === id)?.name ?? "Paciente";
}

const setStatus = (id: string, status: AppointmentStatus) =>
  odontoStore.set((s) => ({ ...s, appointments: s.appointments.map((a) => (a.id === id ? { ...a, status } : a)) }));

// ---------------------------------------------------------------

function Painel() {
  useTitle("Painel | Sorriso Pleno");
  const state = useStore(odontoStore);
  const name = usePatientName();
  const today = todayIso();
  const tomorrow = daysFromToday(1);
  const [reminder, setReminder] = useState<string | null>(null);

  const todays = state.appointments.filter((a) => a.date === today).sort(byTime);
  const toConfirm = state.appointments.filter((a) => a.date === tomorrow && a.status === "agendada").sort(byTime);
  const open = state.budgets.filter((b) => b.status === "aberto");
  const approved = state.budgets.filter((b) => b.status === "aprovado" && b.date >= daysFromToday(-30));
  const missed = state.appointments.filter((a) => a.status === "faltou" && a.date >= daysFromToday(-30) && a.date <= today).length;
  const hour = new Date().getHours();
  const next = todays.find((a) => ["agendada", "confirmada"].includes(a.status));
  const kpis = [
    { label: "Consultas hoje", value: todays.length, hint: `${todays.filter((a) => a.status === "confirmada").length} confirmadas`, icon: CalendarDays },
    { label: "Orçamentos em aberto", value: money(open.reduce((s, b) => s + budgetTotal(b), 0)), hint: plural(open.length, "orçamento", "orçamentos"), icon: ClipboardList },
    { label: "Aprovados em 30 dias", value: money(approved.reduce((s, b) => s + budgetTotal(b), 0)), hint: plural(approved.length, "tratamento", "tratamentos"), icon: BadgeCheck },
    { label: "Faltas em 30 dias", value: missed, hint: "Pacientes que não vieram", icon: UserX },
  ];

  return (
    <>
      <section className="relative overflow-hidden rounded-[1.5rem] bg-[linear-gradient(120deg,#0b3477_0%,#1557c0_45%,#2f86ff_100%)] px-6 py-7 text-white shadow-[0_20px_50px_-24px_rgba(21,87,192,0.8)] sm:px-8 sm:py-9">
        <ClinicHeroArt />
        <div className="relative max-w-xl">
          <p className="text-sm font-medium text-white/70 capitalize">{new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="mt-1 text-[1.85rem] leading-tight font-extrabold tracking-tight sm:text-4xl">
            {hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite"}, Dra. Camila
          </h1>
          <p className="mt-1.5 text-white/80">{plural(todays.filter((a) => a.status !== "cancelada").length, "consulta", "consultas")} hoje na clínica. Sorrisos em dia.</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {next && (
              <Link to={`/odonto/pacientes/${next.subjectId}`} className="flex items-center gap-3 rounded-2xl bg-white/12 px-4 py-2.5 ring-1 ring-white/25 backdrop-blur-sm hover:bg-white/20">
                <span className="tabular rounded-lg bg-white px-2 py-1 text-sm font-bold text-[#1557c0]">{next.start}</span>
                <span className="text-sm leading-tight">
                  <span className="block text-white/70">Próximo paciente</span>
                  <span className="font-semibold">{name(next.subjectId)} · {next.kind}</span>
                </span>
              </Link>
            )}
            <Link to="/odonto/agenda" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[15px] font-semibold text-[#1557c0] shadow-sm hover:bg-[#e4eefd]">
              <CalendarDays className="size-4" aria-hidden="true" />
              Abrir agenda
            </Link>
          </div>
        </div>
      </section>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-(--radius) border border-(--line) bg-(--card) px-5 py-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-(--muted)">{kpi.label}</p>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-(--accent-soft) text-(--accent)">
                <kpi.icon className="size-[18px]" aria-hidden="true" />
              </span>
            </div>
            <p className="tabular mt-1 text-2xl font-extrabold tracking-tight text-[#0b3477]">{kpi.value}</p>
            <p className="mt-0.5 text-xs text-(--muted)">{kpi.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 *:min-w-0 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Hoje" bodyClass="p-0">
          {todays.length ? (
            <ul className="divide-y divide-(--line)">
              {todays.map((a) => {
                const step = nextStep[a.status];
                const dentist = dentistOf(a.professionalId);
                return (
                  <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                    <span className="tabular w-24 shrink-0 text-sm font-semibold">{a.start}–{endTime(a)}</span>
                    <div className="min-w-0 flex-1">
                      <Link to={`/odonto/pacientes/${a.subjectId}`} className="font-semibold hover:underline">{name(a.subjectId)}</Link>
                      <p className="flex items-center gap-1.5 text-sm text-(--muted)">
                        <span className="size-2 rounded-full" style={{ background: dentist?.color }} aria-hidden="true" />
                        {a.kind} com {dentist?.name}
                      </p>
                    </div>
                    <Badge tone={statusInfo[a.status].tone}>{statusInfo[a.status].label}</Badge>
                    {step && (
                      <Button size="sm" variant="secondary" onClick={() => { setStatus(a.id, step.to); toast(`${name(a.subjectId)}: ${statusInfo[step.to].label.toLowerCase()}`); }}>
                        {step.label}
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="p-5"><EmptyState title="Nenhuma consulta hoje" text="Aproveite para confirmar as de amanhã." /></div>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Confirmar as de amanhã" bodyClass="p-0">
            {toConfirm.length ? (
              <ul className="divide-y divide-(--line)">
                {toConfirm.map((a) => {
                  const patient = state.patients.find((p) => p.id === a.subjectId);
                  return (
                    <li key={a.id} className="flex items-center gap-3 px-5 py-3">
                      <span className="tabular text-sm font-semibold">{a.start}</span>
                      <span className="min-w-0 flex-1 truncate">{patient?.name}</span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setReminder(
                            lines(
                              `Olá, ${patient?.name.split(" ")[0]}! Aqui é da ${clinic.name}.`,
                              `Lembrando da sua consulta amanhã às ${a.start} (${a.kind.toLowerCase()}) com ${dentistOf(a.professionalId)?.name}.`,
                              "Pode confirmar respondendo esta mensagem?",
                            ),
                          )
                        }
                      >
                        <MessageCircle className="size-4" aria-hidden="true" />
                        Lembrar
                      </Button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-5 py-4 text-sm text-(--muted)">Todas as consultas de amanhã já estão confirmadas.</p>
            )}
          </Card>

          <Card title="Orçamentos aguardando resposta" bodyClass="p-0" actions={<Link to="/odonto/orcamentos" className="text-sm font-semibold text-(--accent-strong) hover:underline">Ver todos</Link>}>
            <ul className="divide-y divide-(--line)">
              {open.slice(0, 5).map((b) => (
                <li key={b.id}>
                  <Link to={`/odonto/pacientes/${b.patientId}?aba=orcamentos`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-(--bg)">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{name(b.patientId)}</span>
                      <span className="text-sm text-(--muted)">Enviado em {dateShort(b.date)}</span>
                    </span>
                    <span className="tabular font-semibold">{money(budgetTotal(b))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
      {reminder && <WhatsAppPreview open business="o paciente" message={reminder} onClose={() => { setReminder(null); toast("Lembrete pronto para enviar"); }} title="Lembrete de consulta" />}
    </>
  );
}

// ---------------------------------------------------------------

function AgendaPage() {
  useTitle("Agenda | Sorriso Pleno");
  const state = useStore(odontoStore);
  const name = usePatientName();
  const [date, setDate] = useState(todayIso());
  const [view, setView] = useState<"dia" | "semana">("dia");
  const [editing, setEditing] = useState<Partial<Draft> | null>(null);

  const subjects = useMemo(() => [...state.patients].sort((a, b) => a.name.localeCompare(b.name)).map((p) => ({ id: p.id, label: p.name })), [state.patients]);

  return (
    <>
      <PageHeader
        title="Agenda"
        subtitle="Toque em um horário vazio para marcar ou em uma consulta para editar."
        actions={<Button onClick={() => setEditing({ date })}><Plus className="size-4" aria-hidden="true" />Nova consulta</Button>}
      />
      <Agenda
        appointments={state.appointments}
        professionals={dentists}
        subjectName={name}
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
        professionals={dentists}
        subjects={subjects}
        subjectLabel="Paciente"
        professionalLabel="Dentista"
        kinds={appointmentKinds}
        style={modalStyle}
        onSave={(a) => {
          odontoStore.set((s) => ({
            ...s,
            appointments: s.appointments.some((x) => x.id === a.id) ? s.appointments.map((x) => (x.id === a.id ? a : x)) : [...s.appointments, a],
          }));
          toast(editing?.id ? "Consulta atualizada" : `Consulta marcada: ${name(a.subjectId)}, ${dateShort(a.date)} às ${a.start}`);
          setEditing(null);
        }}
        onDelete={(id) => {
          odontoStore.set((s) => ({ ...s, appointments: s.appointments.filter((x) => x.id !== id) }));
          toast("Consulta excluída");
          setEditing(null);
        }}
      />
    </>
  );
}

// ---------------------------------------------------------------

function PatientForm({ open, initial, onClose, onSave }: { open: boolean; initial?: Patient; onClose: () => void; onSave: (p: Patient) => void }) {
  const empty: Patient = { id: "", name: "", birth: "", phone: "", email: "", plan: "Particular", since: todayIso(), notes: "" };
  const [form, setForm] = useState<Patient>(initial ?? empty);
  const [tried, setTried] = useState(false);
  const errors = {
    name: form.name.trim().split(" ").length < 2 ? "Nome e sobrenome." : "",
    phone: form.phone.replace(/\D/g, "").length < 10 ? "Telefone com DDD." : "",
    birth: !form.birth ? "Data de nascimento." : "",
  };
  const set = (key: keyof Patient, value: string) => setForm({ ...form, [key]: value });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar paciente" : "Novo paciente"}
      style={modalStyle}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => { setTried(true); if (!Object.values(errors).some(Boolean)) onSave({ ...form, id: form.id || newId("p"), name: form.name.trim() }); }}>
            Salvar
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome completo" className="sm:col-span-2" error={tried && errors.name}>
          <input data-autofocus value={form.name} onChange={(e) => set("name", e.target.value)} aria-invalid={(tried && !!errors.name) || undefined} className={inputClass} />
        </Field>
        <Field label="Nascimento" error={tried && errors.birth}>
          <input type="date" value={form.birth} onChange={(e) => set("birth", e.target.value)} aria-invalid={(tried && !!errors.birth) || undefined} className={inputClass} />
        </Field>
        <Field label="Celular" error={tried && errors.phone}>
          <input inputMode="tel" value={form.phone} placeholder="(11) 90000-0000" onChange={(e) => set("phone", e.target.value)} aria-invalid={(tried && !!errors.phone) || undefined} className={inputClass} />
        </Field>
        <Field label="E-mail (opcional)">
          <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={inputClass} />
        </Field>
        <Field label="Convênio">
          <select value={form.plan} onChange={(e) => set("plan", e.target.value)} className={inputClass}>
            <option>Particular</option>
            <option>Plano DentalVida</option>
            <option>Plano Sorria+</option>
          </select>
        </Field>
        <Field label="Observações de saúde" className="sm:col-span-2">
          <textarea rows={2} value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Alergias, medicamentos, condições" className={`${inputClass} resize-none`} />
        </Field>
      </div>
    </Modal>
  );
}

function Pacientes() {
  useTitle("Pacientes | Sorriso Pleno");
  const state = useStore(odontoStore);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);

  const list = state.patients
    .filter((p) => matches(query, p.name, p.phone, p.plan))
    .sort((a, b) => a.name.localeCompare(b.name));

  const nextOf = (id: string) =>
    state.appointments.filter((a) => a.subjectId === id && a.date >= todayIso() && a.status !== "cancelada").sort(byTime)[0];

  return (
    <>
      <PageHeader
        title="Pacientes"
        subtitle={plural(state.patients.length, "paciente cadastrado", "pacientes cadastrados")}
        actions={<Button onClick={() => setCreating(true)}><UserPlus className="size-4" aria-hidden="true" />Novo paciente</Button>}
      />
      <div className="mb-4"><SearchInput value={query} onChange={setQuery} placeholder="Buscar por nome, telefone ou convênio" label="Buscar paciente" /></div>
      <Card bodyClass="p-0">
        {list.length ? (
          <TableWrap>
            <table className="w-full min-w-[40rem] text-[15px]">
              <thead>
                <tr><th className={thClass}>Paciente</th><th className={thClass}>Idade</th><th className={thClass}>Convênio</th><th className={thClass}>Próxima consulta</th></tr>
              </thead>
              <tbody>
                {list.map((p) => {
                  const next = nextOf(p.id);
                  return (
                    <tr key={p.id} className="cursor-pointer hover:bg-(--bg)" onClick={() => navigate(`/odonto/pacientes/${p.id}`)}>
                      <td className={tdClass}>
                        <Link to={`/odonto/pacientes/${p.id}`} className="flex items-center gap-3 font-semibold hover:underline" onClick={(e) => e.stopPropagation()}>
                          <Avatar name={p.name} size="sm" />
                          <span>{p.name}<span className="block text-sm font-normal text-(--muted)">{p.phone}</span></span>
                        </Link>
                      </td>
                      <td className={`${tdClass} whitespace-nowrap`}>{age(p.birth).split(" e ")[0]}</td>
                      <td className={tdClass}>{p.plan}</td>
                      <td className={`${tdClass} whitespace-nowrap`}>{next ? `${dateShort(next.date)} às ${next.start}` : <span className="text-(--muted)">Nenhuma</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableWrap>
        ) : (
          <div className="p-5"><EmptyState title={`Nenhum paciente com “${query}”`} action={<Button onClick={() => setCreating(true)}>Cadastrar paciente</Button>} /></div>
        )}
      </Card>
      {creating && (
        <PatientForm
          open
          onClose={() => setCreating(false)}
          onSave={(p) => {
            odontoStore.set((s) => ({ ...s, patients: [...s.patients, p] }));
            toast(`${p.name} cadastrado`);
            setCreating(false);
            navigate(`/odonto/pacientes/${p.id}`);
          }}
        />
      )}
    </>
  );
}

// ---------------------------------------------------------------

function BudgetEditor({ budget, patient, onClose }: { budget: Budget; patient: Patient; onClose: () => void }) {
  const [draft, setDraft] = useState<Budget>(budget);
  const [whats, setWhats] = useState(false);
  const total = budgetTotal(draft);
  const installment = total / draft.installments;
  const isNew = !odontoStore.get().budgets.some((b) => b.id === budget.id);

  const save = (status?: BudgetStatus) => {
    const next = { ...draft, status: status ?? draft.status };
    odontoStore.set((s) => ({
      ...s,
      budgets: s.budgets.some((b) => b.id === next.id) ? s.budgets.map((b) => (b.id === next.id ? next : b)) : [...s.budgets, next],
    }));
    return next;
  };

  const message = lines(
    `Olá, ${patient.name.split(" ")[0]}! Segue o orçamento do seu tratamento na ${clinic.name}:`,
    "",
    ...draft.items.map((i) => `• ${procedureName(i.procedureId)}${i.tooth ? ` (dente ${i.tooth})` : ""}: ${money(i.price)}`),
    "",
    draft.discount ? `Desconto: ${draft.discount}%` : null,
    `*Total: ${money(total)}*${draft.installments > 1 ? `, em ${draft.installments}x de ${money(installment)}` : ""}`,
    "",
    "Qualquer dúvida, é só responder por aqui.",
  );

  return (
    <Modal
      open
      onClose={onClose}
      title={isNew ? "Novo orçamento" : `Orçamento de ${dateFull(draft.date)}`}
      width="44rem"
      style={modalStyle}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="secondary" onClick={() => { save(); setWhats(true); }} disabled={!draft.items.length}>
            <MessageCircle className="size-4" aria-hidden="true" />
            Enviar ao paciente
          </Button>
          <div className="flex flex-wrap gap-2">
            {draft.status !== "recusado" && !isNew && <Button variant="danger" onClick={() => { save("recusado"); toast("Orçamento marcado como recusado"); onClose(); }}>Recusado</Button>}
            {draft.status !== "aprovado" && !isNew && <Button variant="secondary" onClick={() => { save("aprovado"); toast("Orçamento aprovado"); onClose(); }}>Aprovado</Button>}
            <Button onClick={() => { save(); toast("Orçamento salvo"); onClose(); }} disabled={!draft.items.length}>Salvar</Button>
          </div>
        </div>
      }
    >
      <p className="text-sm text-(--muted)">Paciente: <strong className="text-(--ink)">{patient.name}</strong></p>
      <TableWrap>
        <table className="mt-3 w-full min-w-[32rem] text-[15px]">
          <thead><tr><th className={thClass}>Procedimento</th><th className={thClass}>Dente</th><th className={`${thClass} text-right`}>Valor</th><th className={thClass}><span className="sr-only">Tirar</span></th></tr></thead>
          <tbody>
            {draft.items.map((item) => (
              <tr key={item.id}>
                <td className={tdClass}>
                  <select value={item.procedureId} aria-label="Procedimento" onChange={(e) => setDraft({ ...draft, items: draft.items.map((x) => (x.id === item.id ? { ...x, procedureId: e.target.value, price: procedures.find((p) => p.id === e.target.value)!.price } : x)) })} className="w-full rounded-md border border-(--line) px-2 py-1.5">
                    {procedures.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </td>
                <td className={tdClass}>
                  <input inputMode="numeric" aria-label="Dente" value={item.tooth ?? ""} placeholder="—" onChange={(e) => setDraft({ ...draft, items: draft.items.map((x) => (x.id === item.id ? { ...x, tooth: Number(e.target.value.replace(/\D/g, "").slice(0, 2)) || undefined } : x)) })} className="w-14 rounded-md border border-(--line) px-2 py-1.5" />
                </td>
                <td className={`${tdClass} text-right`}>
                  <input inputMode="decimal" aria-label="Valor" value={item.price} onChange={(e) => setDraft({ ...draft, items: draft.items.map((x) => (x.id === item.id ? { ...x, price: Number(e.target.value.replace(",", ".")) || 0 } : x)) })} className="tabular w-24 rounded-md border border-(--line) px-2 py-1.5 text-right" />
                </td>
                <td className={tdClass}>
                  <button type="button" onClick={() => setDraft({ ...draft, items: draft.items.filter((x) => x.id !== item.id) })} className="grid size-8 place-items-center rounded-md hover:bg-(--bg)" aria-label="Tirar procedimento">
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
      <Button variant="ghost" size="sm" className="mt-2" onClick={() => setDraft({ ...draft, items: [...draft.items, { id: newId("i"), procedureId: "avaliacao", price: 150 }] })}>
        <Plus className="size-4" aria-hidden="true" />
        Adicionar procedimento
      </Button>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <Field label="Desconto">
          <select value={draft.discount} onChange={(e) => setDraft({ ...draft, discount: Number(e.target.value) })} className={inputClass}>
            {[0, 5, 8, 10, 15].map((d) => <option key={d} value={d}>{d ? `${d}%` : "Sem desconto"}</option>)}
          </select>
        </Field>
        <Field label="Parcelas">
          <select value={draft.installments} onChange={(e) => setDraft({ ...draft, installments: Number(e.target.value) })} className={inputClass}>
            {[1, 2, 3, 4, 6, 10, 12].map((n) => <option key={n} value={n}>{n === 1 ? "À vista" : `${n}x`}</option>)}
          </select>
        </Field>
        <div className="tabular rounded-lg bg-(--accent-soft) px-4 py-2.5">
          <p className="text-sm text-(--muted)">Total</p>
          <p className="text-xl font-bold">{money(total)}</p>
          {draft.installments > 1 && <p className="text-xs text-(--muted)">{draft.installments}x de {money(installment)}</p>}
        </div>
      </div>
      {whats && <WhatsAppPreview open business={patient.name} message={message} title="Orçamento para o paciente" onClose={() => setWhats(false)} />}
    </Modal>
  );
}

function Paciente() {
  const { id = "" } = useParams();
  const state = useStore(odontoStore);
  const patient = state.patients.find((p) => p.id === id);
  const [params] = useSearchParams();
  const [tab, setTab] = useState<"odontograma" | "orcamentos" | "consultas" | "dados">((params.get("aba") as "orcamentos") ?? "odontograma");
  const [budget, setBudget] = useState<Budget | null>(null);
  const [editing, setEditing] = useState(false);
  useTitle(patient ? `${patient.name} | Sorriso Pleno` : "Paciente");

  if (!patient) {
    return <EmptyState title="Paciente não encontrado" action={<Link to="/odonto/pacientes" className={buttonClass()}>Ver pacientes</Link>} />;
  }

  const marks = state.odontograms[patient.id] ?? {};
  const budgets = state.budgets.filter((b) => b.patientId === patient.id).sort((a, b) => b.date.localeCompare(a.date));
  const visits = state.appointments.filter((a) => a.subjectId === patient.id).sort(byTime).reverse();

  const newBudget = (fromOdontogram: boolean) =>
    setBudget({
      id: newId("o"),
      patientId: patient.id,
      date: todayIso(),
      items: fromOdontogram ? itemsFromOdontogram(marks).map((i) => ({ ...i, id: newId("i") })) : [{ id: newId("i"), procedureId: "avaliacao", price: 150 }],
      discount: 0,
      installments: 1,
      status: "aberto",
    });

  return (
    <>
      <Link to="/odonto/pacientes" className="text-sm font-semibold text-(--accent-strong) hover:underline">Pacientes</Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center gap-4">
        <Avatar name={patient.name} size="lg" />
        <div className="mr-auto min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">{patient.name}</h1>
          <p className="text-(--muted)">{age(patient.birth)}, {patient.plan}, {patient.phone}</p>
        </div>
        <Link to="/odonto/agenda" className={buttonClass("secondary")}>Marcar consulta</Link>
      </div>
      {patient.notes && <p className="mb-5 rounded-lg bg-amber-50 px-4 py-2.5 text-sm text-amber-900">Atenção: {patient.notes}</p>}

      <Tabs
        label="Ficha do paciente"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "odontograma", label: "Odontograma" },
          { id: "orcamentos", label: `Orçamentos (${budgets.length})` },
          { id: "consultas", label: `Consultas (${visits.length})` },
          { id: "dados", label: "Dados" },
        ]}
      />
      <div className="mt-5">
        {tab === "odontograma" && (
          <Odontograma
            marks={marks}
            onChange={(tooth, mark) =>
              odontoStore.set((s) => {
                const current = { ...(s.odontograms[patient.id] ?? {}) };
                if (mark) current[tooth] = mark;
                else delete current[tooth];
                return { ...s, odontograms: { ...s.odontograms, [patient.id]: current } };
              })
            }
            onBudget={() => newBudget(true)}
          />
        )}

        {tab === "orcamentos" && (
          <div className="space-y-3">
            <Button onClick={() => newBudget(false)}><Plus className="size-4" aria-hidden="true" />Novo orçamento</Button>
            {budgets.length ? budgets.map((b) => (
              <button key={b.id} type="button" onClick={() => setBudget(b)} className="flex w-full flex-wrap items-center gap-3 rounded-xl border border-(--line) bg-white px-5 py-4 text-left hover:border-(--accent)">
                <div className="mr-auto">
                  <p className="font-semibold">{dateFull(b.date)}</p>
                  <p className="text-sm text-(--muted)">{b.items.map((i) => procedureName(i.procedureId)).join(", ")}</p>
                </div>
                <Badge tone={budgetTone[b.status]}>{budgetLabel[b.status]}</Badge>
                <span className="tabular font-bold">{money(budgetTotal(b))}</span>
              </button>
            )) : <EmptyState title="Nenhum orçamento ainda" text="Marque os dentes no odontograma e gere o orçamento com um toque." />}
          </div>
        )}

        {tab === "consultas" && (
          <Card bodyClass="p-0">
            <ul className="divide-y divide-(--line)">
              {visits.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <span className="tabular w-32 text-sm font-semibold">{dateFull(a.date)} {a.start}</span>
                  <span className="flex-1">{a.kind} <span className="text-(--muted)">com {dentistOf(a.professionalId)?.name}</span></span>
                  <Badge tone={statusInfo[a.status].tone}>{statusInfo[a.status].label}</Badge>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {tab === "dados" && (
          <Card title="Dados do paciente" actions={<Button size="sm" variant="secondary" onClick={() => setEditing(true)}>Editar</Button>}>
            <dl className="grid gap-4 sm:grid-cols-2">
              {[["Nascimento", dateFull(patient.birth)], ["Celular", patient.phone], ["E-mail", patient.email || "—"], ["Convênio", patient.plan], ["Paciente desde", dateFull(patient.since)], ["Observações", patient.notes || "—"]].map(([k, v]) => (
                <div key={k}><dt className="text-sm text-(--muted)">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
          </Card>
        )}
      </div>

      {budget && <BudgetEditor key={budget.id} budget={budget} patient={patient} onClose={() => setBudget(null)} />}
      {editing && (
        <PatientForm open initial={patient} onClose={() => setEditing(false)} onSave={(p) => { odontoStore.set((s) => ({ ...s, patients: s.patients.map((x) => (x.id === p.id ? p : x)) })); toast("Dados salvos"); setEditing(false); }} />
      )}
    </>
  );
}

// ---------------------------------------------------------------

function Orcamentos() {
  useTitle("Orçamentos | Sorriso Pleno");
  const state = useStore(odontoStore);
  const name = usePatientName();
  const [filter, setFilter] = useState<BudgetStatus | "todos">("todos");
  const [open, setOpen] = useState<Budget | null>(null);
  const list = state.budgets.filter((b) => filter === "todos" || b.status === filter).sort((a, b) => b.date.localeCompare(a.date));
  const sum = (status: BudgetStatus) => state.budgets.filter((b) => b.status === status).reduce((s, b) => s + budgetTotal(b), 0);

  return (
    <>
      <PageHeader title="Orçamentos" subtitle="Acompanhe o que foi enviado, aprovado e recusado." />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Aguardando" value={money(sum("aberto"))} tone="warn" />
        <Stat label="Aprovados" value={money(sum("aprovado"))} tone="ok" />
        <Stat label="Recusados" value={money(sum("recusado"))} />
      </div>
      <div className="my-5 flex flex-wrap gap-1" role="group" aria-label="Filtrar orçamentos">
        {(["todos", "aberto", "aprovado", "recusado"] as const).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className="rounded-full border border-(--line) bg-white px-4 py-1.5 text-sm font-medium aria-pressed:border-(--accent) aria-pressed:bg-(--accent) aria-pressed:text-white">
            {f === "todos" ? "Todos" : budgetLabel[f]}
          </button>
        ))}
      </div>
      <Card bodyClass="p-0">
        <TableWrap>
          <table className="w-full min-w-[38rem] text-[15px]">
            <thead><tr><th className={thClass}>Paciente</th><th className={thClass}>Data</th><th className={thClass}>Situação</th><th className={`${thClass} text-right`}>Total</th></tr></thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id} className="cursor-pointer hover:bg-(--bg)" onClick={() => setOpen(b)}>
                  <td className={tdClass}><button type="button" className="font-semibold hover:underline" onClick={(e) => { e.stopPropagation(); setOpen(b); }}>{name(b.patientId)}</button><span className="block text-sm text-(--muted)">{plural(b.items.length, "procedimento", "procedimentos")}</span></td>
                  <td className={`${tdClass} whitespace-nowrap`}>{dateFull(b.date)}</td>
                  <td className={tdClass}><Badge tone={budgetTone[b.status]}>{budgetLabel[b.status]}</Badge></td>
                  <td className={`${tdClass} tabular text-right font-semibold`}>{money(budgetTotal(b))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </Card>
      {open && <BudgetEditor key={open.id} budget={open} patient={state.patients.find((p) => p.id === open.patientId)!} onClose={() => setOpen(null)} />}
    </>
  );
}

export default function Odonto() {
  const state = useStore(odontoStore);
  const pending = state.budgets.filter((b) => b.status === "aberto").length;
  const today = state.appointments.filter((a) => a.date === todayIso() && a.status !== "cancelada").length;

  return (
    <Shell
      brand="Sorriso Pleno"
      brandShort="SP"
      brandIcon={<ToothIcon className="size-5" />}
      tagline="Clínica odontológica"
      theme={THEME}
      sidebarArt={<ClinicSidebarArt />}
      user={{ name: "Dra. Camila Rocha", role: "Dentista responsável" }}
      onReset={() => { odontoStore.reset(); toast("Dados de exemplo restaurados"); }}
      nav={[
        { to: "/odonto", label: "Painel", icon: LayoutDashboard, end: true },
        { to: "/odonto/agenda", label: "Agenda", icon: CalendarDays, badge: today },
        { to: "/odonto/pacientes", label: "Pacientes", icon: Users },
        { to: "/odonto/orcamentos", label: "Orçamentos", icon: ClipboardList, badge: pending },
      ]}
    >
      <Routes>
        <Route index element={<Painel />} />
        <Route path="agenda" element={<AgendaPage />} />
        <Route path="pacientes" element={<Pacientes />} />
        <Route path="pacientes/:id" element={<Paciente />} />
        <Route path="orcamentos" element={<Orcamentos />} />
      </Routes>
    </Shell>
  );
}

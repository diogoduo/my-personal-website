import { useEffect, useState } from "react";
import Modal from "../shared/Modal";
import { daysFromToday } from "../shared/format";
import { newId } from "../shared/store";
import { findConflict, statusInfo, toTime, type Appointment, type AppointmentStatus } from "./appointments";
import type { Professional } from "./Agenda";
import { Button, Field, inputClass } from "./ui";

export interface Draft {
  id?: string;
  subjectId: string;
  professionalId: string;
  date: string;
  start: string;
  duration: number;
  kind: string;
  status: AppointmentStatus;
  notes: string;
}

interface Props {
  open: boolean;
  initial: Partial<Draft> | null;
  onClose: () => void;
  onSave: (appointment: Appointment) => void;
  onDelete?: (id: string) => void;
  appointments: Appointment[];
  professionals: Professional[];
  subjects: { id: string; label: string }[];
  subjectLabel: string;
  professionalLabel: string;
  kinds: { label: string; duration: number }[];
  style: React.CSSProperties;
}

const times = Array.from({ length: 23 }, (_, i) => toTime(8 * 60 + i * 30));

// Formulário de marcar ou editar consulta, com aviso de conflito de horário.
export default function AppointmentModal({ open, initial, onClose, onSave, onDelete, appointments, professionals, subjects, subjectLabel, professionalLabel, kinds, style }: Props) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTried(false);
    setDraft({
      subjectId: "",
      professionalId: professionals[0]?.id ?? "",
      date: daysFromToday(0),
      start: "09:00",
      duration: kinds[0]?.duration ?? 30,
      kind: kinds[0]?.label ?? "",
      status: "agendada",
      notes: "",
      ...initial,
    } as Draft);
  }, [open, initial, professionals, kinds]);

  if (!open || !draft) return null;

  const conflict = draft.subjectId ? findConflict(appointments, draft) : undefined;
  const missing = !draft.subjectId;
  const editing = Boolean(draft.id);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft({ ...draft, [key]: value });

  const save = () => {
    setTried(true);
    if (missing || conflict) return;
    onSave({ ...draft, id: draft.id ?? newId("c"), notes: draft.notes.trim() || undefined });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? "Editar consulta" : "Nova consulta"}
      width="34rem"
      style={style}
      className="text-(--ink)"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          {editing && onDelete ? (
            <Button variant="danger" onClick={() => onDelete(draft.id!)}>Excluir</Button>
          ) : <span />}
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>Cancelar</Button>
            <Button onClick={save}>{editing ? "Salvar" : "Marcar consulta"}</Button>
          </div>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={subjectLabel} className="sm:col-span-2" error={tried && missing && `Escolha o ${subjectLabel.toLowerCase()}.`}>
          <select data-autofocus value={draft.subjectId} onChange={(e) => set("subjectId", e.target.value)} aria-invalid={(tried && missing) || undefined} className={inputClass}>
            <option value="">Selecione</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </Field>
        <Field label={professionalLabel}>
          <select value={draft.professionalId} onChange={(e) => set("professionalId", e.target.value)} className={inputClass}>
            {professionals.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="Tipo">
          <select
            value={draft.kind}
            onChange={(e) => {
              const kind = kinds.find((k) => k.label === e.target.value);
              setDraft({ ...draft, kind: e.target.value, duration: kind?.duration ?? draft.duration });
            }}
            className={inputClass}
          >
            {kinds.map((k) => <option key={k.label}>{k.label}</option>)}
          </select>
        </Field>
        <Field label="Data">
          <input type="date" value={draft.date} onChange={(e) => set("date", e.target.value)} className={inputClass} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Horário">
            <select value={draft.start} onChange={(e) => set("start", e.target.value)} className={inputClass}>
              {times.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Duração">
            <select value={draft.duration} onChange={(e) => set("duration", Number(e.target.value))} className={inputClass}>
              {[15, 30, 45, 60, 90, 120].map((d) => <option key={d} value={d}>{d} min</option>)}
            </select>
          </Field>
        </div>
        {editing && (
          <Field label="Situação" className="sm:col-span-2">
            <select value={draft.status} onChange={(e) => set("status", e.target.value as AppointmentStatus)} className={inputClass}>
              {Object.entries(statusInfo).map(([key, info]) => <option key={key} value={key}>{info.label}</option>)}
            </select>
          </Field>
        )}
        <Field label="Observações (opcional)" className="sm:col-span-2">
          <textarea rows={2} value={draft.notes} onChange={(e) => set("notes", e.target.value)} className={`${inputClass} resize-none`} />
        </Field>
      </div>
      {conflict && (
        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900" role="alert">
          Esse horário já está ocupado ({conflict.start}, {conflict.kind}). Escolha outro horário ou outro {professionalLabel.toLowerCase()}.
        </p>
      )}
    </Modal>
  );
}

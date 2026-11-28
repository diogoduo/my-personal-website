import { useState } from "react";
import { Check } from "lucide-react";
import { conditions, type ToothCondition, type ToothMark } from "./data";
import { Button, cx, inputClass } from "../sistema/ui";

// Odontograma na numeração FDI: arcada de cima 18→11 | 21→28,
// arcada de baixo 48→41 | 31→38, como o dentista vê o paciente.
const UPPER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

/** molares são mais largos; incisivos mais estreitos */
const widthOf = (tooth: number) => {
  const pos = tooth % 10;
  return pos >= 6 ? 34 : pos >= 4 ? 28 : 24;
};

function Tooth({ tooth, mark, upper, selected, onClick }: { tooth: number; mark?: ToothMark; upper: boolean; selected: boolean; onClick: () => void }) {
  const w = widthOf(tooth);
  const info = mark ? conditions[mark.condition] : null;
  const fill = !info ? "#ffffff" : mark!.condition === "ausente" ? "#f1f5f9" : info.color;
  const molar = tooth % 10 >= 6;
  // Coroa arredondada com raiz para cima (arcada superior) ou para baixo
  const crown = molar
    ? `M3 ${upper ? 26 : 4} q0 ${upper ? 14 : -0} ${w / 2 - 3} 14 q${w / 2 - 3} 0 ${w / 2 - 3} -14`
    : "";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={`Dente ${tooth}${info ? `: ${info.label}${mark!.done ? ", feito" : ", a tratar"}` : ", sem marcação"}`}
      className={cx("group flex flex-col items-center gap-1 rounded-md px-0.5 py-1", selected && "bg-(--accent-soft) ring-2 ring-(--accent)")}
    >
      {!upper && <span className="tabular text-[11px] font-medium text-(--muted)">{tooth}</span>}
      <svg width={Math.round(w * 1.3)} height="57" viewBox={`0 0 ${w} 44`} aria-hidden="true" className="transition-transform group-hover:scale-110">
        {/* raiz */}
        <path
          d={upper ? `M${w * 0.25} 22 L${w * 0.32} 2 L${w * 0.5} 8 L${w * 0.68} 2 L${w * 0.75} 22 Z` : `M${w * 0.25} 22 L${w * 0.32} 42 L${w * 0.5} 36 L${w * 0.68} 42 L${w * 0.75} 22 Z`}
          fill={mark?.condition === "canal" ? info!.color : "#f8fafc"}
          stroke="#94a3b8"
          strokeWidth="1"
          strokeDasharray={mark?.condition === "ausente" ? "2 2" : undefined}
        />
        {/* coroa */}
        <rect
          x="1.5"
          y={upper ? 20 : 4}
          width={w - 3}
          height="20"
          rx={molar ? 7 : 9}
          fill={mark?.condition === "canal" ? "#ffffff" : fill}
          stroke={selected ? "var(--accent)" : "#94a3b8"}
          strokeWidth={selected ? 2 : 1}
          strokeDasharray={mark?.condition === "ausente" ? "3 2" : undefined}
        />
        {crown && <path d={crown} fill="none" stroke="#cbd5e1" strokeWidth="0.8" />}
        {mark?.condition === "extracao" && (
          <path d={`M4 ${upper ? 23 : 7} L${w - 4} ${upper ? 37 : 21} M${w - 4} ${upper ? 23 : 7} L4 ${upper ? 37 : 21}`} stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        )}
        {mark && !mark.done && mark.condition !== "ausente" && (
          <circle cx={w - 5} cy={upper ? 24 : 8} r="3.2" fill="#ffffff" stroke="#1f2937" strokeWidth="1.2" />
        )}
      </svg>
      {upper && <span className="tabular text-[11px] font-medium text-(--muted)">{tooth}</span>}
    </button>
  );
}

interface Props {
  marks: Record<number, ToothMark>;
  onChange: (tooth: number, mark: ToothMark | null) => void;
  onBudget: () => void;
}

export default function Odontograma({ marks, onChange, onBudget }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const mark = selected ? marks[selected] : undefined;
  const pending = Object.values(marks).filter((m) => !m.done && conditions[m.condition].procedure).length;

  const row = (teeth: number[], upper: boolean) => (
    <div className="flex items-end justify-center gap-0.5">
      {teeth.map((tooth, i) => (
        <div key={tooth} className={cx("flex", i === 8 && "ml-3 border-l border-dashed border-(--line) pl-3")}>
          <Tooth tooth={tooth} mark={marks[tooth]} upper={upper} selected={selected === tooth} onClick={() => setSelected(selected === tooth ? null : tooth)} />
        </div>
      ))}
    </div>
  );

  return (
    <div className="grid gap-5 *:min-w-0 xl:grid-cols-[1fr_18rem]">
      <div className="rounded-xl border border-(--line) bg-white p-4">
        <div className="overflow-x-auto pb-2">
          <div className="mx-auto w-max space-y-4">
            <p className="text-center text-xs font-medium text-(--muted)">Arcada superior</p>
            {row(UPPER, true)}
            <div className="border-t border-(--line)" />
            {row(LOWER, false)}
            <p className="text-center text-xs font-medium text-(--muted)">Arcada inferior</p>
          </div>
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-(--line) pt-3 text-xs text-(--muted)">
          {Object.entries(conditions).map(([key, info]) => (
            <li key={key} className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm border border-slate-300" style={{ background: info.color }} aria-hidden="true" />
              {info.label}
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded-full border border-slate-700 bg-white" aria-hidden="true" />
            Bolinha: a tratar
          </li>
        </ul>
      </div>

      <div className="rounded-xl border border-(--line) bg-white p-4">
        {selected ? (
          <>
            <p className="font-semibold">Dente {selected}</p>
            <fieldset className="mt-3">
              <legend className="text-sm text-(--muted)">Condição</legend>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {(Object.keys(conditions) as ToothCondition[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={mark?.condition === key}
                    onClick={() => onChange(selected, { condition: key, done: key === "ausente" || key === "restauracao" ? true : mark?.done ?? false, note: mark?.note })}
                    className="flex items-center gap-2 rounded-lg border border-(--line) px-2.5 py-2 text-sm aria-pressed:border-(--accent) aria-pressed:bg-(--accent-soft)"
                  >
                    <span className="size-3 shrink-0 rounded-sm border border-slate-300" style={{ background: conditions[key].color }} aria-hidden="true" />
                    {conditions[key].label}
                  </button>
                ))}
              </div>
            </fieldset>
            {mark && mark.condition !== "ausente" && (
              <div className="mt-4 grid grid-cols-2 gap-1.5" role="group" aria-label="Situação">
                {[false, true].map((done) => (
                  <button
                    key={String(done)}
                    type="button"
                    aria-pressed={mark.done === done}
                    onClick={() => onChange(selected, { ...mark, done })}
                    className="rounded-lg border border-(--line) px-2.5 py-2 text-sm font-medium aria-pressed:border-(--accent) aria-pressed:bg-(--accent) aria-pressed:text-white"
                  >
                    {done ? "Feito" : "A tratar"}
                  </button>
                ))}
              </div>
            )}
            {mark && (
              <label className="mt-4 block text-sm">
                Anotação
                <input value={mark.note ?? ""} onChange={(e) => onChange(selected, { ...mark, note: e.target.value || undefined })} className={inputClass} placeholder="Ex.: face oclusal" />
              </label>
            )}
            {mark && (
              <Button variant="ghost" size="sm" className="mt-3" onClick={() => onChange(selected, null)}>
                Limpar dente
              </Button>
            )}
          </>
        ) : (
          <p className="text-sm text-(--muted)">Toque em um dente para marcar a condição e se já foi tratado.</p>
        )}
        <div className="mt-5 border-t border-(--line) pt-4">
          <p className="text-sm">
            {pending ? (
              <><strong>{pending}</strong> {pending === 1 ? "dente a tratar" : "dentes a tratar"}.</>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-(--muted)"><Check className="size-4" aria-hidden="true" /> Nada a tratar.</span>
            )}
          </p>
          <Button className="mt-3 w-full" disabled={!pending} onClick={onBudget}>
            Gerar orçamento
          </Button>
        </div>
      </div>
    </div>
  );
}

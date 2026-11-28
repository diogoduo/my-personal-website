import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import Modal from "../shared/Modal";
import { money } from "../shared/format";
import { img } from "../shared/img";
import type { Dish } from "./data";
import { defaultSelections, unitPrice } from "./cart";

interface ItemSheetProps {
  dish: Dish | null;
  onClose: () => void;
  onAdd: (dish: Dish, selections: Record<string, string[]>, qty: number, note: string) => void;
  themeStyle: React.CSSProperties;
}

export default function ItemSheet({ dish, onClose, onAdd, themeStyle }: ItemSheetProps) {
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");

  // Recomeça as escolhas a cada prato aberto
  useEffect(() => {
    if (!dish) return;
    setSelections(defaultSelections(dish));
    setQty(1);
    setNote("");
  }, [dish]);

  if (!dish) return null;

  const price = unitPrice(dish, selections);

  const toggle = (groupId: string, choiceId: string, single: boolean) => {
    setSelections((current) => {
      const chosen = current[groupId] ?? [];
      if (single) return { ...current, [groupId]: [choiceId] };
      return {
        ...current,
        [groupId]: chosen.includes(choiceId)
          ? chosen.filter((id) => id !== choiceId)
          : [...chosen, choiceId],
      };
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={dish.name}
      variant="sheet"
      width="34rem"
      style={themeStyle}
      className="bg-(--paper) text-(--ink) [&_h2]:font-(family-name:--display) [&_h2]:text-2xl"
      footer={
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-full border border-(--line)">
            <button
              type="button"
              className="grid size-11 place-items-center rounded-full hover:bg-black/5 disabled:opacity-40"
              onClick={() => setQty((n) => Math.max(1, n - 1))}
              disabled={qty === 1}
              aria-label="Diminuir quantidade"
            >
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <span className="tabular w-6 text-center font-semibold" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              className="grid size-11 place-items-center rounded-full hover:bg-black/5"
              onClick={() => setQty((n) => Math.min(20, n + 1))}
              aria-label="Aumentar quantidade"
            >
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            className="flex flex-1 items-center justify-between rounded-full bg-(--tomato) px-5 py-3 font-semibold text-white hover:brightness-95"
            onClick={() => onAdd(dish, selections, qty, note)}
          >
            <span>Adicionar</span>
            <span className="tabular">{money(price * qty)}</span>
          </button>
        </div>
      }
    >
      {dish.photo && (
        <img
          src={img(dish.photo)}
          alt=""
          className="-mx-5 -mt-4 mb-4 aspect-[16/10] w-[calc(100%+2.5rem)] max-w-none object-cover"
        />
      )}
      <p className="text-[15px] leading-relaxed text-(--ink)/80">{dish.description}</p>

      {dish.options?.map((group) => (
        <fieldset key={group.id} className="mt-6">
          <legend className="mb-2 flex w-full items-baseline justify-between text-sm font-semibold">
            {group.label}
            <span className="text-xs font-normal text-(--ink)/55">
              {group.type === "single" ? "Escolha 1" : "Opcional"}
            </span>
          </legend>
          <div className="divide-y divide-(--line) rounded-xl border border-(--line)">
            {group.choices.map((choice) => {
              const single = group.type === "single";
              const checked = (selections[group.id] ?? []).includes(choice.id);
              return (
                <label
                  key={choice.id}
                  className="flex cursor-pointer items-center gap-3 px-4 py-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-(--tomato)"
                >
                  <input
                    type={single ? "radio" : "checkbox"}
                    name={`${dish.id}-${group.id}`}
                    checked={checked}
                    onChange={() => toggle(group.id, choice.id, single)}
                    className="size-4 accent-(--tomato)"
                  />
                  <span className="flex-1">{choice.label}</span>
                  {choice.price !== 0 && (
                    <span className="tabular text-sm text-(--ink)/65">
                      {choice.price > 0 ? "+ " : "− "}
                      {money(Math.abs(choice.price))}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      <label className="mt-6 block text-sm font-semibold" htmlFor={`obs-${dish.id}`}>
        Alguma observação?
      </label>
      <textarea
        id={`obs-${dish.id}`}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        rows={2}
        maxLength={140}
        placeholder="Ex.: sem cebola, ponto da massa"
        className="mt-2 w-full resize-none rounded-xl border border-(--line) bg-white px-3 py-2 text-[15px]"
      />
    </Modal>
  );
}

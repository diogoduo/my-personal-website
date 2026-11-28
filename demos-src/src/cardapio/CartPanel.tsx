import { useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { money } from "../shared/format";
import { useStore } from "../shared/store";
import WhatsAppPreview from "../shared/WhatsAppPreview";
import { restaurant } from "./data";
import {
  buildMessage,
  cartStore,
  describeSelections,
  emptyCheckout,
  findDish,
  lineTotal,
  missingFields,
  summarize,
  type Checkout,
} from "./cart";

// Carrinho + dados do pedido. Usado no painel lateral (computador)
// e dentro da folha que sobe no celular.
export default function CartPanel() {
  const cart = useStore(cartStore);
  const [checkout, setCheckout] = useState<Checkout>(emptyCheckout);
  const [step, setStep] = useState<"itens" | "dados">("itens");
  const [tried, setTried] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const totals = summarize(cart, checkout.mode);
  const missing = tried ? missingFields(checkout) : [];

  const update = <K extends keyof Checkout>(key: K, value: Checkout[K]) =>
    setCheckout((current) => ({ ...current, [key]: value }));

  const changeQty = (key: string, delta: number) =>
    cartStore.set((current) =>
      current
        .map((line) => (line.key === key ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0),
    );

  const send = () => {
    setTried(true);
    if (missingFields(checkout).length) {
      document.getElementById(`ck-${missingFields(checkout)[0]}`)?.focus();
      return;
    }
    setMessage(buildMessage(cart, checkout));
  };

  if (!cart.length) {
    return (
      <div className="flex flex-col items-center px-6 py-12 text-center">
        <ShoppingBag className="size-10 text-(--ink)/30" aria-hidden="true" />
        <p className="mt-4 font-semibold">Seu pedido está vazio</p>
        <p className="mt-1 text-sm text-(--ink)/60">
          Toque em um prato para escolher e adicionar.
        </p>
      </div>
    );
  }

  // className vai no bloco (coluna da grade); o resto vai no input
  const field = (key: keyof Checkout, label: string, { className, ...props }: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={className}>
      <label htmlFor={`ck-${key}`} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={`ck-${key}`}
        value={checkout[key] as string}
        onChange={(event) => update(key, event.target.value as never)}
        aria-invalid={missing.includes(key) || undefined}
        className="mt-1 w-full rounded-lg border border-(--line) bg-white px-3 py-2.5 text-[15px] aria-invalid:border-(--tomato)"
        {...props}
      />
      {missing.includes(key) && (
        <p className="mt-1 text-xs text-(--tomato)">Preencha este campo para enviar.</p>
      )}
    </div>
  );

  return (
    <div className="flex flex-col">
      {step === "itens" ? (
        <ul className="divide-y divide-(--line)">
          {cart.map((line) => {
            const dish = findDish(line.dishId);
            if (!dish) return null;
            const details = describeSelections(dish, line.selections);
            return (
              <li key={line.key} className="flex gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-snug">{dish.name}</p>
                  {details && <p className="text-sm text-(--ink)/65">{details}</p>}
                  {line.note && <p className="text-sm text-(--ink)/65 italic">Obs.: {line.note}</p>}
                  <p className="tabular mt-1 text-sm font-semibold">{money(lineTotal(line))}</p>
                </div>
                <div className="flex items-center self-center rounded-full border border-(--line)">
                  <button
                    type="button"
                    onClick={() => changeQty(line.key, -1)}
                    className="grid size-9 place-items-center rounded-full hover:bg-black/5"
                    aria-label={line.qty === 1 ? `Tirar ${dish.name}` : `Diminuir ${dish.name}`}
                  >
                    {line.qty === 1 ? (
                      <Trash2 className="size-4" aria-hidden="true" />
                    ) : (
                      <Minus className="size-4" aria-hidden="true" />
                    )}
                  </button>
                  <span className="tabular w-5 text-center text-sm font-semibold">{line.qty}</span>
                  <button
                    type="button"
                    onClick={() => changeQty(line.key, 1)}
                    className="grid size-9 place-items-center rounded-full hover:bg-black/5"
                    aria-label={`Aumentar ${dish.name}`}
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
          noValidate
        >
          {field("name", "Seu nome", { autoComplete: "name", placeholder: "Como chamamos você" })}

          <fieldset>
            <legend className="text-sm font-medium">Como quer receber?</legend>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {(["entrega", "retirada"] as const).map((mode) => (
                <label
                  key={mode}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-(--line) px-3 py-2.5 text-[15px] has-[:checked]:border-(--olive) has-[:checked]:bg-(--olive) has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-(--tomato)"
                >
                  <input
                    type="radio"
                    name="modo"
                    className="sr-only"
                    checked={checkout.mode === mode}
                    onChange={() => update("mode", mode)}
                  />
                  {mode === "entrega" ? "Entrega" : "Retirar no balcão"}
                </label>
              ))}
            </div>
          </fieldset>

          {checkout.mode === "entrega" && (
            <div className="grid grid-cols-3 gap-3">
              {field("street", "Rua", { autoComplete: "address-line1", className: "col-span-3" })}
              {field("number", "Número", { inputMode: "numeric", className: "col-span-1" })}
              {field("district", "Bairro", { className: "col-span-2" })}
              {field("complement", "Complemento (opcional)", { className: "col-span-3", placeholder: "Apto, bloco, referência" })}
            </div>
          )}

          <fieldset>
            <legend className="text-sm font-medium">Pagamento</legend>
            <div className="mt-1 grid grid-cols-3 gap-2">
              {(["pix", "cartao", "dinheiro"] as const).map((payment) => (
                <label
                  key={payment}
                  className="flex cursor-pointer items-center justify-center rounded-lg border border-(--line) px-2 py-2.5 text-center text-sm has-[:checked]:border-(--olive) has-[:checked]:bg-(--olive) has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-(--tomato)"
                >
                  <input
                    type="radio"
                    name="pagamento"
                    className="sr-only"
                    checked={checkout.payment === payment}
                    onChange={() => update("payment", payment)}
                  />
                  {{ pix: "Pix", cartao: "Cartão", dinheiro: "Dinheiro" }[payment]}
                </label>
              ))}
            </div>
          </fieldset>

          {checkout.payment === "dinheiro" &&
            field("change", "Troco para quanto? (opcional)", { inputMode: "decimal", placeholder: "Ex.: 100" })}
          {checkout.payment === "cartao" && (
            <p className="text-sm text-(--ink)/65">A maquininha vai junto com o entregador.</p>
          )}
        </form>
      )}

      <dl className="tabular mt-4 space-y-1 border-t border-(--line) pt-4 text-[15px]">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd>{money(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>{checkout.mode === "entrega" ? "Entrega" : "Retirada no balcão"}</dt>
          <dd>{totals.delivery ? money(totals.delivery) : "Grátis"}</dd>
        </div>
        <div className="flex justify-between pt-1 text-lg font-semibold">
          <dt>Total</dt>
          <dd>{money(totals.total)}</dd>
        </div>
      </dl>

      {totals.belowMinimum && (
        <p className="mt-3 rounded-lg bg-(--tomato)/10 px-3 py-2 text-sm text-(--tomato)">
          O pedido mínimo é de {money(restaurant.minimumOrder)}. Falta{" "}
          {money(restaurant.minimumOrder - totals.subtotal)}.
        </p>
      )}

      <div className="mt-4 flex gap-2">
        {step === "dados" && (
          <button
            type="button"
            onClick={() => setStep("itens")}
            className="rounded-full border border-(--line) px-4 py-3 font-medium hover:bg-black/5"
          >
            Voltar
          </button>
        )}
        <button
          type="button"
          disabled={totals.belowMinimum}
          onClick={() => (step === "itens" ? setStep("dados") : send())}
          className="flex-1 rounded-full bg-(--tomato) px-5 py-3 font-semibold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {step === "itens" ? "Continuar" : "Enviar pedido pelo WhatsApp"}
        </button>
      </div>

      {message && (
        <WhatsAppPreview
          open
          onClose={() => setMessage(null)}
          business={restaurant.name}
          message={message}
          title="Seu pedido está pronto"
        />
      )}
    </div>
  );
}

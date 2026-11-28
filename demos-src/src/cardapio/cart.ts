import { createStore, newId } from "../shared/store";
import { money } from "../shared/format";
import { lines } from "../shared/whatsapp";
import { dishes, restaurant, type Dish } from "./data";

export interface CartLine {
  key: string;
  dishId: string;
  qty: number;
  /** id do grupo de opções → ids das escolhas */
  selections: Record<string, string[]>;
  note: string;
}

export interface Checkout {
  name: string;
  mode: "entrega" | "retirada";
  street: string;
  number: string;
  district: string;
  complement: string;
  payment: "pix" | "cartao" | "dinheiro";
  change: string;
}

export const emptyCheckout: Checkout = {
  name: "",
  mode: "entrega",
  street: "",
  number: "",
  district: "",
  complement: "",
  payment: "pix",
  change: "",
};

export const cartStore = createStore<CartLine[]>("cantina-carrinho", 1, () => []);

export const findDish = (id: string) => dishes.find((dish) => dish.id === id);

/** Seleção inicial: a primeira escolha de cada grupo "single" */
export const defaultSelections = (dish: Dish) =>
  Object.fromEntries(
    (dish.options ?? []).map((group) => [
      group.id,
      group.type === "single" ? [group.choices[0].id] : [],
    ]),
  ) as Record<string, string[]>;

export const unitPrice = (dish: Dish, selections: Record<string, string[]>) => {
  let price = dish.price;
  for (const group of dish.options ?? []) {
    for (const choiceId of selections[group.id] ?? []) {
      price += group.choices.find((choice) => choice.id === choiceId)?.price ?? 0;
    }
  }
  return price;
};

/** "Broto, 4 fatias; Recheada com catupiry" */
export const describeSelections = (dish: Dish, selections: Record<string, string[]>) =>
  (dish.options ?? [])
    .flatMap((group) =>
      (selections[group.id] ?? [])
        .map((id) => group.choices.find((choice) => choice.id === id))
        // a escolha padrão sem custo (ex.: borda tradicional) não precisa aparecer
        .filter((choice) => choice && !(group.type === "single" && choice.price === 0 && group.choices[0].id === choice.id))
        .map((choice) => choice!.label),
    )
    .join("; ");

export const lineTotal = (line: CartLine) => {
  const dish = findDish(line.dishId);
  return dish ? unitPrice(dish, line.selections) * line.qty : 0;
};

export const summarize = (cart: CartLine[], mode: Checkout["mode"]) => {
  const subtotal = cart.reduce((sum, line) => sum + lineTotal(line), 0);
  const items = cart.reduce((sum, line) => sum + line.qty, 0);
  const delivery = mode === "entrega" && subtotal > 0 ? restaurant.deliveryFee : 0;
  return {
    subtotal,
    items,
    delivery,
    total: subtotal + delivery,
    belowMinimum: subtotal > 0 && subtotal < restaurant.minimumOrder,
  };
};

/** Adiciona ao carrinho; se já existe a mesma combinação, soma a quantidade */
export const addLine = (
  cart: CartLine[],
  dishId: string,
  selections: Record<string, string[]>,
  qty: number,
  note: string,
): CartLine[] => {
  const same = cart.find(
    (line) =>
      line.dishId === dishId &&
      line.note.trim() === note.trim() &&
      JSON.stringify(line.selections) === JSON.stringify(selections),
  );
  if (same) {
    return cart.map((line) => (line === same ? { ...line, qty: line.qty + qty } : line));
  }
  return [...cart, { key: newId("l"), dishId, selections, qty, note: note.trim() }];
};

export const paymentLabel = {
  pix: "Pix",
  cartao: "Cartão na entrega",
  dinheiro: "Dinheiro",
} as const;

export const buildMessage = (cart: CartLine[], checkout: Checkout) => {
  const totals = summarize(cart, checkout.mode);

  const items = cart.map((line) => {
    const dish = findDish(line.dishId)!;
    const details = describeSelections(dish, line.selections);
    return lines(
      `${line.qty}x ${dish.name}${details ? ` (${details})` : ""}: ${money(lineTotal(line))}`,
      line.note ? `   Obs.: ${line.note}` : null,
    );
  });

  const address =
    checkout.mode === "entrega"
      ? `Entregar em: ${checkout.street}, ${checkout.number}${
          checkout.complement ? `, ${checkout.complement}` : ""
        }, ${checkout.district}`
      : "Vou retirar no balcão";

  const change =
    checkout.payment === "dinheiro" && checkout.change.trim()
      ? ` (troco para R$ ${checkout.change.trim()})`
      : "";

  return lines(
    `*Novo pedido para ${restaurant.name}*`,
    "",
    ...items,
    "",
    `Subtotal: ${money(totals.subtotal)}`,
    checkout.mode === "entrega" && `Entrega: ${money(totals.delivery)}`,
    `*Total: ${money(totals.total)}*`,
    "",
    `Nome: ${checkout.name.trim()}`,
    address,
    `Pagamento: ${paymentLabel[checkout.payment]}${change}`,
  );
};

/** Campos que faltam preencher antes de enviar */
export const missingFields = (checkout: Checkout) => {
  const missing: string[] = [];
  if (!checkout.name.trim()) missing.push("name");
  if (checkout.mode === "entrega") {
    if (!checkout.street.trim()) missing.push("street");
    if (!checkout.number.trim()) missing.push("number");
    if (!checkout.district.trim()) missing.push("district");
  }
  return missing;
};

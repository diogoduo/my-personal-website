import { money, number } from "../shared/format";
import { lines, optional } from "../shared/whatsapp";
import type { Product, Store } from "./data";

export interface QuoteItem {
  key: string;
  productId: string;
  /** variante → opção escolhida */
  choices: Record<string, string>;
  /** quantidade em unidades, m² ou metros lineares */
  qty: number;
  /** medidas digitadas (pedra: "120 × 60 cm") para aparecer no pedido */
  detail?: string;
}

export interface Customer {
  name: string;
  extra: string;
  note: string;
}

export const unitPriceOf = (product: Product, choices: Record<string, string>) =>
  product.price +
  (product.variants ?? []).reduce((sum, variant) => {
    const option = variant.options.find((o) => o.label === choices[variant.id]);
    return sum + (option?.extra ?? 0);
  }, 0);

export const itemTotal = (product: Product, item: QuoteItem) => unitPriceOf(product, item.choices) * item.qty;

/** Área em m² a partir de comprimento e largura em centímetros */
export const areaM2 = (lengthCm: number, widthCm: number) =>
  Math.round(((lengthCm * widthCm) / 10_000) * 100) / 100;

/** Arredonda para o múltiplo da caixa (piso vendido em caixas de 1,44 m²) */
export const roundToStep = (qty: number, step?: number) =>
  step ? Math.ceil(qty / step - 1e-9) * step : qty;

export const quantityLabel = (product: Product, qty: number) => {
  const m = product.measure;
  if (m.kind === "area") return `${number(qty, 2)} m²`;
  if (m.kind === "linear") return `${number(qty, 2)} m de parede`;
  if (m.step) return `${number(qty, 2)} ${m.plural}`;
  return `${number(qty)} ${qty === 1 ? m.unit : m.plural}`;
};

export const priceUnitLabel = (product: Product) => {
  const m = product.measure;
  if (m.kind === "area") return "por m²";
  if (m.kind === "linear") return "por metro de parede";
  return `por ${m.unit}`;
};

export function buildQuoteMessage(store: Store, items: QuoteItem[], customer: Customer) {
  const total = items.reduce((sum, item) => {
    const product = store.products.find((p) => p.id === item.productId);
    return product ? sum + itemTotal(product, item) : sum;
  }, 0);

  const rows = items.map((item) => {
    const product = store.products.find((p) => p.id === item.productId)!;
    const choices = Object.values(item.choices).join(", ");
    return lines(
      `• ${product.name}${choices ? ` (${choices})` : ""}`,
      `   ${quantityLabel(product, item.qty)}${item.detail ? `, ${item.detail}` : ""}`,
    );
  });

  return lines(
    `Olá, ${store.short}! Quero um orçamento:`,
    "",
    ...rows,
    "",
    `Estimativa do site: ${money(total)}`,
    "",
    `Nome: ${customer.name.trim()}`,
    optional(customer.extra, `${store.extraField.label}: ${customer.extra.trim()}`),
    optional(customer.note, `Observações: ${customer.note.trim()}`),
  );
}

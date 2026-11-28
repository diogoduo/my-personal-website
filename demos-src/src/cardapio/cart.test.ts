import { describe, expect, it } from "vitest";
import {
  addLine,
  buildMessage,
  defaultSelections,
  describeSelections,
  emptyCheckout,
  findDish,
  missingFields,
  summarize,
  unitPrice,
} from "./cart";

const margherita = findDish("horta")!;

describe("carrinho da cantina", () => {
  it("começa com a primeira opção de cada grupo e sem adicionais", () => {
    expect(defaultSelections(margherita)).toEqual({ tamanho: ["grande"], borda: ["tradicional"] });
    expect(unitPrice(margherita, defaultSelections(margherita))).toBe(69);
  });

  it("soma borda e desconta o tamanho broto", () => {
    const price = unitPrice(margherita, { tamanho: ["broto"], borda: ["catupiry"] });
    expect(price).toBe(69 - Math.round(69 * 0.38) + 12);
  });

  it("descreve só o que foge do padrão", () => {
    expect(describeSelections(margherita, defaultSelections(margherita))).toBe("");
    expect(describeSelections(margherita, { tamanho: ["broto"], borda: ["catupiry"] })).toBe(
      "Broto, 4 fatias; Recheada com catupiry",
    );
  });

  it("junta itens iguais em uma linha", () => {
    let cart = addLine([], "tiramisu", {}, 1, "");
    cart = addLine(cart, "tiramisu", {}, 2, "");
    expect(cart).toHaveLength(1);
    expect(cart[0].qty).toBe(3);
    cart = addLine(cart, "tiramisu", {}, 1, "sem cacau");
    expect(cart).toHaveLength(2);
  });

  it("cobra entrega só quando é entrega e avisa o pedido mínimo", () => {
    const cart = addLine([], "agua", {}, 2, "");
    expect(summarize(cart, "entrega")).toMatchObject({ subtotal: 12, delivery: 8, total: 20, belowMinimum: true });
    expect(summarize(cart, "retirada")).toMatchObject({ delivery: 0, total: 12 });
  });

  it("monta a mensagem do WhatsApp com itens, total e endereço", () => {
    const cart = addLine([], "horta", { tamanho: ["grande"], borda: ["catupiry"] }, 2, "sem orégano");
    const message = buildMessage(cart, {
      ...emptyCheckout,
      name: "Ana",
      street: "Rua Treze de Maio",
      number: "100",
      district: "Bela Vista",
      payment: "dinheiro",
      change: "200",
    });
    expect(message).toContain("2x Da horta (Recheada com catupiry): R$");
    expect(message).toContain("Obs.: sem orégano");
    expect(message).toContain("Entregar em: Rua Treze de Maio, 100, Bela Vista");
    expect(message).toContain("Pagamento: Dinheiro (troco para R$ 200)");
  });

  it("pede endereço só na entrega", () => {
    expect(missingFields(emptyCheckout)).toEqual(["name", "street", "number", "district"]);
    expect(missingFields({ ...emptyCheckout, name: "Ana", mode: "retirada" })).toEqual([]);
  });
});

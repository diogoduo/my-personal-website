import { describe, expect, it } from "vitest";
import { configs, consumeStock, itemSummary, orderTotal, storeFor, subtotal, withStatus, type OsItem } from "./data";

const items: OsItem[] = [
  { id: "a", kind: "servico", description: "Troca de óleo", qty: 1, price: 120 },
  { id: "b", kind: "peca", description: "Óleo", qty: 4, price: 48, catalogId: "p-oleo" },
];

describe("ordem de serviço", () => {
  it("soma serviços e peças e aplica o desconto", () => {
    expect(subtotal(items, "servico")).toBe(120);
    expect(subtotal(items, "peca")).toBe(192);
    expect(orderTotal({ items, discount: 12 })).toBe(300);
    expect(orderTotal({ items, discount: 999 })).toBe(0);
  });

  it("registra cada mudança de situação no histórico", () => {
    const order = storeFor("mecanica").get().orders[0];
    const next = withStatus(order, "aguardando", "Orçamento enviado");
    expect(next.status).toBe("aguardando");
    expect(next.history.at(-1)).toMatchObject({ status: "aguardando", note: "Orçamento enviado" });
  });

  it("tira do estoque as peças usadas, sem ficar negativo", () => {
    const stock = [{ id: "p-oleo", name: "Óleo", qty: 3, min: 10, price: 48 }];
    expect(consumeStock(stock, items)[0].qty).toBe(0);
  });

  it("monta o resumo do veículo e do aparelho", () => {
    expect(itemSummary(configs.mecanica, { item: { modelo: "Fiat Argo", placa: "ABC1D23", ano: "2021" } })).toBe("Fiat Argo, ABC1D23");
    const tech = storeFor("assistencia").get();
    expect(tech.orders).toHaveLength(9);
    expect(tech.stock.length).toBeGreaterThan(0);
  });
});

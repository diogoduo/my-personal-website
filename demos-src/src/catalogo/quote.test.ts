import { describe, expect, it } from "vitest";
import { money } from "../shared/format";
import { stores } from "./data";
import { areaM2, buildQuoteMessage, itemTotal, quantityLabel, roundToStep, unitPriceOf } from "./quote";

const obra = stores["material-de-construcao"];
const pedra = stores.marmoraria;
const find = (store: typeof obra, id: string) => store.products.find((p) => p.id === id)!;

describe("orçamento do catálogo", () => {
  it("soma o acréscimo da opção escolhida", () => {
    const porcelanato = find(obra, "porcelanato");
    expect(unitPriceOf(porcelanato, { acabamento: "Polido", cor: "Bege areia" })).toBeCloseTo(81.9);
    expect(unitPriceOf(porcelanato, { acabamento: "Acetinado", cor: "Bege areia" })).toBeCloseTo(69.9);
  });

  it("calcula a área da pedra em m² a partir de centímetros", () => {
    expect(areaM2(240, 60)).toBe(1.44);
    expect(areaM2(185, 55)).toBe(1.02);
  });

  it("arredonda o piso para caixas inteiras", () => {
    // 10 m² pedem 7 caixas de 1,44 m² (10,08 m²)
    expect(roundToStep(10, 1.44)).toBeCloseTo(10.08);
    expect(roundToStep(2.88, 1.44)).toBeCloseTo(2.88);
    expect(roundToStep(3)).toBe(3);
  });

  it("escreve a quantidade com a unidade certa", () => {
    expect(quantityLabel(find(obra, "cimento"), 1)).toBe("1 saco");
    expect(quantityLabel(find(obra, "cimento"), 12)).toBe("12 sacos");
    expect(quantityLabel(find(pedra, "carrara"), 1.5)).toBe("1,50 m²");
  });

  it("monta a mensagem com itens, estimativa e dados do cliente", () => {
    const carrara = find(pedra, "carrara");
    const item = { key: "a", productId: "carrara", choices: { acabamento: "Polido" }, qty: 1.44, detail: "240 × 60 cm" };
    expect(itemTotal(carrara, item)).toBeCloseTo(1857.6);
    const message = buildQuoteMessage(pedra, [item], { name: "Carlos", extra: "Lavabo", note: "" });
    expect(message).toContain("• Mármore branco Carrara (Polido)");
    expect(message).toContain("1,44 m², 240 × 60 cm");
    expect(message).toContain(`Estimativa do site: ${money(1857.6)}`);
    expect(message).toContain("Onde vai a pedra?: Lavabo");
    expect(message).not.toContain("Observações");
    // sem linha em branco sobrando no fim
    expect(message.endsWith("Onde vai a pedra?: Lavabo")).toBe(true);
  });
});

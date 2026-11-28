import { describe, expect, it } from "vitest";
import { findConflict } from "../sistema/appointments";
import { budgetTotal, itemsFromOdontogram, odontoStore } from "./data";

describe("clínica odonto", () => {
  it("orçamento aplica o desconto sobre a soma", () => {
    expect(budgetTotal({ items: [{ id: "a", procedureId: "canal", price: 950 }, { id: "b", procedureId: "coroa", price: 1600 }], discount: 10 })).toBe(2295);
  });

  it("gera itens só dos dentes a tratar que têm procedimento", () => {
    const items = itemsFromOdontogram({
      26: { condition: "carie", done: false },
      16: { condition: "carie", done: false },
      36: { condition: "restauracao", done: true },
      46: { condition: "canal", done: true },
      37: { condition: "ausente", done: false },
    });
    expect(items.map((i) => [i.tooth, i.procedureId])).toEqual([[16, "restauracao"], [26, "restauracao"]]);
  });

  it("os dados de exemplo não têm consultas em conflito", () => {
    const { appointments } = odontoStore.get();
    const conflicts = appointments.filter((a) => findConflict(appointments, a));
    expect(conflicts).toEqual([]);
    expect(appointments.length).toBeGreaterThan(60);
  });
});

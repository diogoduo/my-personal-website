import { describe, expect, it } from "vitest";
import { monthlyFromAnnual, simulate } from "./finance";

describe("simulação de financiamento", () => {
  it("converte taxa anual em mensal equivalente", () => {
    expect((1 + monthlyFromAnnual(0.12)) ** 12).toBeCloseTo(1.12, 10);
  });

  it("calcula a parcela da tabela Price", () => {
    // 300 mil em 30 anos a 1% ao mês (≈ 12,68% a.a.) dá cerca de R$ 3.085,84
    const annual = 1.01 ** 12 - 1;
    const sim = simulate(400_000, 100_000, 30, annual);
    expect(sim.financed).toBe(300_000);
    expect(sim.months).toBe(360);
    expect(sim.price).toBeCloseTo(3085.84, 1);
  });

  it("no SAC a primeira parcela é maior e a última quase só amortiza", () => {
    const sim = simulate(500_000, 100_000, 20, 0.11);
    expect(sim.sacFirst).toBeGreaterThan(sim.price);
    expect(sim.sacLast).toBeLessThan(sim.price);
    expect(sim.sacLast).toBeCloseTo((400_000 / 240) * (1 + sim.monthlyRate), 6);
  });

  it("entrada maior que o imóvel não financia nada", () => {
    expect(simulate(300_000, 400_000, 10, 0.1).price).toBe(0);
  });
});

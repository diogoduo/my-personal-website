import { describe, expect, it } from "vitest";
import { findConflict } from "../sistema/appointments";
import { latestVaccines, vaccineState, vetStore } from "./data";

describe("clínica veterinária", () => {
  it("classifica a vacina pela data da próxima dose", () => {
    expect(vaccineState({ next: "2026-12-10" }, "2026-12-01")).toBe("vence_logo");
    expect(vaccineState({ next: "2027-03-01" }, "2026-12-01")).toBe("em_dia");
    expect(vaccineState({ next: "2026-11-30" }, "2026-12-01")).toBe("atrasada");
  });

  it("considera só a dose mais recente de cada vacina", () => {
    const list = [
      { id: "1", petId: "a", name: "V10", date: "2025-01-01", next: "2026-01-01", batch: "", vetId: "v1" },
      { id: "2", petId: "a", name: "V10", date: "2026-01-02", next: "2027-01-02", batch: "", vetId: "v1" },
    ];
    expect(latestVaccines(list).map((v) => v.id)).toEqual(["2"]);
  });

  it("tem vacinas atrasadas e vencendo nos dados de exemplo, e nenhuma consulta em conflito", () => {
    const { vaccines, appointments } = vetStore.get();
    const states = latestVaccines(vaccines).map((v) => vaccineState(v));
    expect(states).toContain("atrasada");
    expect(states).toContain("vence_logo");
    expect(appointments.filter((a) => findConflict(appointments, a))).toEqual([]);
  });
});

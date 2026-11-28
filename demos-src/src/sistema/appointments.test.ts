import { describe, expect, it } from "vitest";
import { endTime, findConflict, overlaps, toMinutes, toTime, type Appointment } from "./appointments";

const base: Appointment = {
  id: "a",
  subjectId: "p1",
  professionalId: "d1",
  date: "2026-12-01",
  start: "09:00",
  duration: 60,
  kind: "Limpeza",
  status: "agendada",
};

describe("agenda", () => {
  it("converte horários", () => {
    expect(toMinutes("09:30")).toBe(570);
    expect(toTime(570)).toBe("09:30");
    expect(endTime({ start: "13:45", duration: 30 })).toBe("14:15");
  });

  it("detecta sobreposição só quando os horários se cruzam", () => {
    expect(overlaps({ start: "09:00", duration: 60 }, { start: "09:30", duration: 30 })).toBe(true);
    expect(overlaps({ start: "09:00", duration: 60 }, { start: "10:00", duration: 30 })).toBe(false);
  });

  it("acha conflito do mesmo profissional no mesmo dia, ignorando canceladas e a própria consulta", () => {
    const list = [base, { ...base, id: "b", start: "11:00", status: "cancelada" as const }];
    expect(findConflict(list, { ...base, id: undefined, start: "09:30" })?.id).toBe("a");
    expect(findConflict(list, { ...base, id: undefined, professionalId: "d2" })).toBeUndefined();
    expect(findConflict(list, { ...base, id: undefined, start: "11:00" })).toBeUndefined();
    expect(findConflict(list, { ...base })).toBeUndefined();
  });
});

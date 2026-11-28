// Formatação no padrão brasileiro, usada em todas as demos.

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const money = (value: number) => brl.format(value);

/** R$ 1.250.000 sem centavos (preço de imóvel, por exemplo) */
export const moneyShort = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);

export const number = (value: number, digits = 0) =>
  new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);

/** Data em ISO local (AAAA-MM-DD), sem fuso, para datas de agenda */
export const isoDate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

/** Converte "AAAA-MM-DD" em Date local (meia-noite) */
export const fromIso = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** Hoje + n dias, em ISO */
export const daysFromToday = (n: number) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + n);
  return isoDate(date);
};

export const todayIso = () => daysFromToday(0);

export const dateShort = (iso: string) =>
  fromIso(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });

export const dateLong = (iso: string) =>
  fromIso(iso).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

export const dateFull = (iso: string) =>
  fromIso(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

export const weekdayShort = (iso: string) =>
  fromIso(iso).toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");

/** Diferença em dias entre duas datas ISO (b - a) */
export const diffDays = (a: string, b: string) =>
  Math.round((fromIso(b).getTime() - fromIso(a).getTime()) / 86_400_000);

/** Idade em anos e meses a partir da data de nascimento */
export const age = (birthIso: string) => {
  const birth = fromIso(birthIso);
  const now = new Date();
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${rest} ${rest === 1 ? "mês" : "meses"}`;
  if (rest === 0) return `${years} ${years === 1 ? "ano" : "anos"}`;
  return `${years} ${years === 1 ? "ano" : "anos"} e ${rest} ${rest === 1 ? "mês" : "meses"}`;
};

/** Iniciais para avatar: "Ana Paula Souza" vira "AS" */
export const initials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
};

/** Remove acentos e deixa minúsculo, para buscas */
export const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export const matches = (query: string, ...fields: (string | undefined)[]) => {
  const q = normalize(query.trim());
  if (!q) return true;
  return fields.some((field) => field && normalize(field).includes(q));
};

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

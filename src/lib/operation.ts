export const WEEKDAYS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];
export type OpeningHours = {
  weekday: number;
  is_open: boolean;
  opens_at: string;
  closes_at: string;
};
export function centsFromInput(value: string): number | null {
  if (!/^\d{1,7}(?:[.,]\d{1,2})?$/.test(value.trim())) return null;
  const [whole, fraction = ""] = value.trim().replace(",", ".").split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(cents) ? cents : null;
}
export function money(cents: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}
export function operationToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
export function availableDate(
  date: string,
  hours: OpeningHours[],
  today = operationToday(),
) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const requested = new Date(`${date}T12:00:00Z`);
  if (
    Number.isNaN(requested.valueOf()) ||
    requested.toISOString().slice(0, 10) !== date
  )
    return false;
  const earliest = new Date(`${today}T12:00:00Z`);
  earliest.setUTCDate(earliest.getUTCDate() + 2);
  return (
    requested >= earliest &&
    Boolean(hours.find((day) => day.weekday === requested.getUTCDay())?.is_open)
  );
}

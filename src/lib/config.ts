/** Single place for the currency shown across the app. */
export const CURRENCY = "EGP";

/** Largest single recharge an admin can make (TBD-7). The database enforces the same limit. */
export const MAX_RECHARGE = 10000;

/** A session ends after this many minutes without activity (LOG-7). */
export const SESSION_IDLE_MINUTES = 30;

const moneyFormat = new Intl.NumberFormat("en-GB", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatMoney(amount: number): string {
  return `${moneyFormat.format(amount)} ${CURRENCY}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Dates read like "23 Dec 2026". */
export function formatDate(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()] ?? ""} ${date.getFullYear()}`;
}

/** Formats a database date such as "2026-12-23". */
export function formatIsoDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return formatDate(new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1));
}

export function formatDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${formatDate(date)}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** The network's time zone. The database dates tickets with the same one (app_today). */
export const TIME_ZONE = "Africa/Cairo";

/** Today as "YYYY-MM-DD" on the network's clock, whatever the visitor's time zone is. */
export function todayIso(now: Date = new Date()): string {
  // The "en-CA" locale writes dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

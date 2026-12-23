/** Single place for the currency shown across the app. */
export const CURRENCY = "EGP";

export const PASSWORD_MIN_LENGTH = 8;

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

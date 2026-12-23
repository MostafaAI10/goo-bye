import { MAX_RECHARGE } from "./config";

export type TripType = "One Way" | "Return";
export type TicketClass = "First" | "Second";

const round2 = (n: number) => Math.round(n * 100) / 100;

/** BR-4: One Way = the fare, Return = twice the fare. The database charges the same way. */
export function totalPrice(fare: number, tripType: TripType): number {
  return round2(tripType === "Return" ? fare * 2 : fare);
}

/** BKG-8: how much is missing from the balance; 0 when the balance is enough. */
export function missingAmount(total: number, balance: number): number {
  return Math.max(0, round2(total - balance));
}

/** RCH-4: a recharge is a positive amount with at most two decimals, up to the limit. */
export function parseAmount(text: string): { amount: number } | { error: string } {
  const value = text.trim();
  if (!value) return { error: "Enter the amount to add." };
  if (!/^\d+(\.\d{1,2})?$/.test(value))
    return { error: "Enter a positive amount with at most two decimals, like 50 or 50.50." };
  const amount = Number(value);
  if (amount <= 0) return { error: "The amount must be greater than zero." };
  if (amount > MAX_RECHARGE)
    return { error: `The most you can add at once is ${MAX_RECHARGE.toLocaleString("en-GB")}.` };
  return { amount };
}

/** RPT-3: both dates are needed and the start date is not after the end date. */
export function validateDateRange(from: string, to: string): string | null {
  if (!from || !to) return "Choose both a start date and an end date.";
  if (from > to) return "Date range error: the start date can't be after the end date.";
  return null;
}

export interface StationInput {
  name: string;
  code: string;
}

/** STN-2: name and code are required; the code is 2 to 10 letters or digits. */
export function validateStation(input: StationInput): Partial<Record<keyof StationInput, string>> {
  const errors: Partial<Record<keyof StationInput, string>> = {};
  const name = input.name.trim();
  const code = input.code.trim();
  if (!name) errors.name = "Enter the station name.";
  else if (name.length > 100) errors.name = "Use 100 characters or fewer for the name.";
  if (!code) errors.code = "Enter the station code.";
  else if (!/^[A-Za-z0-9]{2,10}$/.test(code))
    errors.code = "Use 2 to 10 letters or digits for the code, like CEN.";
  return errors;
}

/** Makes a value safe for a CSV cell, including cells a spreadsheet would run as a formula. */
export function csvCell(value: string | number): string {
  let text = String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

import { ApiError } from "./api";
import { formatMoney, MAX_RECHARGE } from "./config";

const MESSAGES: Record<string, string> = {
  not_allowed: "Not allowed: your account can't do this.",
  invalid_input: "Some of the details are missing or not valid. Check them and try again.",
  same_station: "Please choose two different stations.",
  no_fare: "No fare is set for this route and class yet. Choose another route.",
  not_found: "We couldn't find this ticket in your account.",
  ticket_expired: "Ticket expired: a receipt can only be printed on the travel date.",
  user_not_found: "User not found. Check the e-mail or name and search again.",
  invalid_amount: `Enter a positive amount with at most two decimals, up to ${MAX_RECHARGE.toLocaleString("en-GB")}.`,
  self_recharge: "You can't recharge your own account.",
  missing_name: "Enter the name.",
  missing_code: "Enter the station code.",
  name_too_long: "Use 100 characters or fewer for the name.",
  too_long: "Use 100 characters or fewer for the name.",
  invalid_code: "Use 2 to 10 letters or digits for the code, like CEN.",
  duplicate_name: "A station with this name already exists.",
  duplicate_code: "A station with this code already exists.",
  missing_dates: "Choose both a start date and an end date.",
  date_range: "Date range error: the start date can't be after the end date.",
  request_failed: "We couldn't reach the service. Check your connection and try again.",
};

/** Turns any failure into a sentence that says what is wrong and how to fix it. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === "low_balance") {
      const missing = Number(error.details["missing"] ?? 0);
      return `Low balance: you need ${formatMoney(missing)} more for this ticket. Nothing was charged.`;
    }
    return MESSAGES[error.code] ?? MESSAGES["request_failed"] ?? "";
  }
  return MESSAGES["request_failed"] ?? "";
}

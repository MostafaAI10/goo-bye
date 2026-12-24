import { supabase } from "@/integrations/supabase/client";

import type { TicketClass, TripType } from "./rules";

export interface Station {
  stationId: number;
  name: string;
  code: string;
}

export interface Fare {
  sourceStationId: number;
  destinationStationId: number;
  ticketClass: TicketClass;
  price: number;
}

export interface Ticket {
  ticketId: number;
  ticketNumber: string;
  passengerName: string;
  source: string;
  sourceCode: string;
  destination: string;
  destinationCode: string;
  travelDate: string;
  ticketClass: TicketClass;
  tripType: TripType;
  totalPrice: number;
  status: "Valid" | "Expired";
}

export interface FoundUser {
  userId: string;
  fullName: string;
  email: string;
  balance: number;
}

export interface Recharge {
  logId: number;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  date: string;
}

export interface ReportRow {
  ticketId: number;
  ticketNumber: string;
  passenger: string;
  source: string;
  destination: string;
  travelDate: string;
  ticketClass: TicketClass;
  tripType: TripType;
  totalPrice: number;
}

export interface ReportFilters {
  from: string;
  to: string;
  station: number | null;
  ticketClass: TicketClass | null;
}

/** A refusal the database explained with a code, such as "low_balance". */
export class ApiError extends Error {
  code: string;
  details: Record<string, unknown>;
  constructor(code: string, details: Record<string, unknown> = {}) {
    super(code);
    this.code = code;
    this.details = details;
  }
}

function unwrap<T>(data: unknown, error: { message: string } | null): T {
  if (error) throw new ApiError("request_failed");
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new ApiError("request_failed");
  const body = data as Record<string, unknown>;
  if (typeof body["error"] === "string") throw new ApiError(body["error"], body);
  return body as T;
}

export async function listStations(): Promise<Station[]> {
  const { data, error } = await supabase
    .from("Station")
    .select("stationId,name,code")
    .order("name");
  if (error) throw new ApiError("request_failed");
  return data;
}

export async function listFares(): Promise<Fare[]> {
  const all: Fare[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("Fare")
      .select("sourceStationId,destinationStationId,ticketClass,price")
      .order("fareId")
      .range(from, from + 999);
    if (error) throw new ApiError("request_failed");
    for (const row of data) {
      all.push({ ...row, ticketClass: row.ticketClass as TicketClass, price: Number(row.price) });
    }
    if (data.length < 1000) return all;
  }
}

export async function bookTicket(input: {
  source: number;
  destination: number;
  tripType: TripType;
  ticketClass: TicketClass;
  requestId: string;
}): Promise<{ ticket: Ticket; balance: number }> {
  const { data, error } = await supabase.rpc("book_ticket", {
    _source: input.source,
    _destination: input.destination,
    _trip_type: input.tripType,
    _ticket_class: input.ticketClass,
    _request_id: input.requestId,
  });
  return unwrap(data, error);
}

export async function myTickets(): Promise<Ticket[]> {
  const { data, error } = await supabase.rpc("my_tickets");
  return unwrap<{ tickets: Ticket[] }>(data, error).tickets;
}

export async function recordReceipt(
  ticketId: number,
): Promise<{ printedAt: string; fileName: string }> {
  const { data, error } = await supabase.rpc("record_receipt", { _ticket_id: ticketId });
  return unwrap(data, error);
}

export async function setFullName(name: string): Promise<void> {
  const { data, error } = await supabase.rpc("set_full_name", { _name: name });
  unwrap(data, error);
}

export async function searchUsers(query: string): Promise<FoundUser[]> {
  const { data, error } = await supabase.rpc("search_users", { _q: query });
  return unwrap<{ users: FoundUser[] }>(data, error).users;
}

export async function rechargeBalance(
  userId: string,
  amount: number,
): Promise<{ balanceBefore: number; balanceAfter: number }> {
  const { data, error } = await supabase.rpc("recharge_balance", {
    _user_id: userId,
    _amount: amount,
  });
  return unwrap(data, error);
}

export async function recentRecharges(userId: string): Promise<Recharge[]> {
  const { data, error } = await supabase
    .from("BalanceLog")
    .select("logId,amount,balanceBefore,balanceAfter,date")
    .eq("userId", userId)
    .order("date", { ascending: false })
    .order("logId", { ascending: false })
    .limit(5);
  if (error) throw new ApiError("request_failed");
  return data.map((row) => ({
    ...row,
    amount: Number(row.amount),
    balanceBefore: Number(row.balanceBefore),
    balanceAfter: Number(row.balanceAfter),
  }));
}

export async function addStation(name: string, code: string): Promise<Station> {
  const { data, error } = await supabase.rpc("add_station", { _name: name, _code: code });
  return unwrap(data, error);
}

function reportArgs(filters: ReportFilters) {
  return {
    _date_from: filters.from,
    _date_to: filters.to,
    // The generated types mark these as required, but the database accepts "no filter".
    _station: filters.station as number,
    _ticket_class: filters.ticketClass as string,
  };
}

export async function ticketsReport(
  filters: ReportFilters,
): Promise<{ totalTickets: number; totalMoney: number; rows: ReportRow[] }> {
  const { data, error } = await supabase.rpc("tickets_report", reportArgs(filters));
  return unwrap(data, error);
}

export async function saveReportExport(
  filters: ReportFilters,
  fileName: string,
): Promise<{ fileName: string }> {
  const { data, error } = await supabase.rpc("save_report_export", {
    ...reportArgs(filters),
    _file_name: fileName,
  });
  return unwrap(data, error);
}

export async function adminDashboard(): Promise<{
  ticketsToday: number;
  incomeToday: number;
  users: number;
  stations: number;
}> {
  const { data, error } = await supabase.rpc("admin_dashboard");
  return unwrap(data, error);
}

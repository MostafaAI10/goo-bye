import {
  BarChart3,
  LayoutDashboard,
  MapPin,
  Ticket,
  TicketPlus,
  UserRound,
  Wallet,
} from "lucide-react";

/** Menu items per role: people only ever see the functions their role allows. */
export const USER_NAV = [
  { to: "/book", label: "Book ticket", icon: TicketPlus },
  { to: "/tickets", label: "My tickets", icon: Ticket },
  { to: "/account", label: "Account", icon: UserRound },
] as const;

export const ADMIN_NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/recharge", label: "Recharge balance", icon: Wallet },
  { to: "/admin/stations", label: "Stations", icon: MapPin },
  { to: "/admin/reports", label: "Tickets report", icon: BarChart3 },
] as const;

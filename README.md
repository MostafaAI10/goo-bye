# Goo Bye

Local train ticketing: passengers book tickets from a prepaid balance and print receipts; admins recharge balances, add stations and export tickets reports.

**Live app**: https://goo-bye.lovable.app

Built with TanStack Start, React, TypeScript, Tailwind and PostgreSQL (Lovable Cloud).

[SRS-Local Train Ticketing Application V02.pdf](https://github.com/user-attachments/files/36817125/SRS-Local.Train.Ticketing.Application.V02.pdf)


## Run it

```sh
bun install
bun run dev     # local server
bun run test    # unit and routing tests
bun run build
```

## Features (SRS section 4)

| Feature | Page | Database function |
|---|---|---|
| 4.1 Register Account | `/register` | `ensure_person`, `set_full_name` |
| 4.2 Login | `/login` | hosted sign-in (see "Known gaps") |
| 4.3 Book Ticket | `/book` | `book_ticket` |
| 4.4 View My Tickets | `/tickets` | `my_tickets` |
| 4.5 Print Receipt | `/tickets/:id/receipt` | `record_receipt` |
| 4.6 Recharge Balance | `/admin/recharge` | `search_users`, `recharge_balance` |
| 4.7 Add Station | `/admin/stations` | `add_station` |
| 4.8 View Tickets Report | `/admin/reports` | `tickets_report`, `save_report_export` |

Price, balance and role checks run inside the database functions, and row level security limits what each person can read.

## Known gaps against the SRS

- **Password and account lock (REG-1, REG-2, LOG-2 to LOG-6, SEC-1, SEC-2).** The password is entered on Lovable's hosted sign-in step. The app does not check the password rule or count failed attempts: `failedAttempts` and `lockedUntil` are not used.
- **New stations have no fares.** As the SRS assumes (A-5, STN-5), fares are loaded in the database, so a station added in the app cannot be booked until its fares are added.

## Database

Names follow the SRS class diagram. The schema is in `drizzle/migrations/` and is managed through Lovable.

```mermaid
erDiagram
  AbstractPerson ||--o| User : "is a"
  AbstractPerson ||--o| Admin : "is a"
  User ||--o{ Ticket : books
  User ||--o{ BalanceLog : has
  Admin ||--o{ BalanceLog : recharges
  Station ||--o{ Ticket : "source / destination"
  Station ||--o{ Fare : "source / destination"
  Ticket ||--o{ Receipt : has
  Admin ||--o{ Report : uses
  Station |o--o{ Report : "filters by"
  Report ||--o{ ExportRecord : creates
```

## Demo script (about 5 minutes)

1. Register a passenger and confirm the name.
2. As admin, open **Recharge balance**, find the passenger and add 100.
3. As the passenger, book a **Return**, **First class** ticket.
4. Open **My tickets**, then print or download the receipt.
5. As admin, add a station.
6. Open **Tickets report** for today and export the CSV.

The first admin is set in the database migration (the project owner's account). Sample stations: Central, North Gate, Riverside, Airport, Old Town, Harbour.

## Lovable

Commits on the connected branch sync to [the Lovable project](https://lovable.dev/projects/ef9f794d-1789-4ffe-aed3-cdf129afdb0a). Do not force push or rewrite pushed history (see `AGENTS.md`).

<div align="center">

<img src="public/brand/goo-bye-logo-blue.png" alt="Goo bye" width="260">

### Local Train Ticketing Application

Book a ticket, pay from a prepaid balance, print the receipt.

**Software Engineering course project** · Computer Science Engineering Technology · SUTECH · December 2026

[**Live demo**](https://goo-bye.lovable.app) · [**SRS document (PDF)**](https://github.com/user-attachments/files/36817125/SRS-Local.Train.Ticketing.Application.V02.pdf) · [**Screenshots**](#screenshots) · [**Models**](#system-models)

![React](https://img.shields.io/badge/React-19-1A73E8?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-1A73E8?logo=typescript&logoColor=white)
![TanStack Start](https://img.shields.io/badge/TanStack-Start-0D1B2A)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-1A73E8?logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-RLS-0D1B2A?logo=postgresql&logoColor=white)
![Tests](https://img.shields.io/badge/tests-19_passing-2BC48A)

<img src="docs/screenshots/home.png" alt="Home page with an animated 3D high-speed train" width="900">

</div>

---

## Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Requirements](#requirements)
- [System models](#system-models)
- [Architecture](#architecture)
- [Security](#security)
- [Getting started](#getting-started)
- [Testing](#testing)
- [Demo script](#demo-script)
- [Known gaps](#known-gaps-against-the-srs)
- [Team](#team)

## Overview

Passengers of a local train network usually queue at a counter to buy a ticket. **Goo bye** moves that online: a passenger chooses two stations, a trip type and a class, sees the price, and pays from a prepaid balance. Station staff recharge balances, add stations and monitor sales.

| Actor | Can do |
|---|---|
| **Passenger** | Register, log in, book a ticket, view tickets, print or download a receipt |
| **Admin** | Recharge balances, add stations, view sales charts, filter and export tickets reports |

**Out of scope for release 1.0:** online payment, seat reservation, timetables, cancellation and refunds.

## Screenshots

> The data shown in these screenshots is sample data.

### Passenger

| Book a ticket | My tickets |
|:---:|:---:|
| <img src="docs/screenshots/book.png" alt="Booking form with price summary"> | <img src="docs/screenshots/tickets.png" alt="List of the passenger's tickets"> |
| **Receipt** | **Account** |
| <img src="docs/screenshots/receipt.png" alt="Printable ticket receipt"> | <img src="docs/screenshots/account.png" alt="Account page with balance"> |
| **Register** | **Log in** |
| <img src="docs/screenshots/register.png" alt="Registration form"> | <img src="docs/screenshots/login.png" alt="Login form"> |

### Admin

<div align="center"><img src="docs/screenshots/admin-dashboard.png" alt="Admin dashboard with sales charts" width="850"></div>

| Recharge balance | Stations | Tickets report |
|:---:|:---:|:---:|
| <img src="docs/screenshots/admin-recharge.png" alt="Recharging a passenger's balance"> | <img src="docs/screenshots/admin-stations.png" alt="Adding a station"> | <img src="docs/screenshots/admin-reports.png" alt="Filtered tickets report"> |

### Mobile

<div align="center">
<img src="docs/screenshots/mobile-home.png" alt="Home page on a phone" width="240">
<img src="docs/screenshots/mobile-book.png" alt="Booking on a phone" width="240">
<img src="docs/screenshots/mobile-tickets.png" alt="Tickets on a phone" width="240">
</div>

## Requirements

Requirement IDs refer to the SRS.

| SRS | Feature | Actor | Page | Database function |
|---|---|---|---|---|
| 4.1 | Register Account (REG) | Passenger | `/register` | `ensure_person`, `set_full_name` |
| 4.2 | Login (LOG) | Both | `/login` | Hosted sign-in ([see gaps](#known-gaps-against-the-srs)) |
| 4.3 | Book Ticket (BKG) | Passenger | `/book` | `book_ticket` |
| 4.4 | View My Tickets (TKT) | Passenger | `/tickets` | `my_tickets` |
| 4.5 | Print Receipt (RCP) | Passenger | `/tickets/:id/receipt` | `record_receipt` |
| 4.6 | Recharge Balance (RCH) | Admin | `/admin/recharge` | `search_users`, `recharge_balance` |
| 4.7 | Add Station (STN) | Admin | `/admin/stations` | `add_station` |
| 4.8 | View Tickets Report (RPT) | Admin | `/admin/reports` | `tickets_report`, `save_report_export` |

### Key business rules

- A ticket is paid only from the prepaid balance, which can never be negative.
- A **Return** ticket costs twice the **One Way** fare.
- Source and destination must be different stations.
- A ticket is valid on its travel date; an expired ticket cannot be printed.
- Only an admin can add money, and every recharge is logged.
- Admin accounts are not created by self-registration.

## System models

### Use case diagram

```mermaid
flowchart LR
  P(["👤 Passenger"])
  A(["🛠️ Admin"])
  subgraph S["Goo bye system"]
    R([Register Account])
    L([Login])
    B([Book Ticket])
    V([View My Tickets])
    Pr([Print Receipt])
    Rc([Recharge Balance])
    St([Add Station])
    Rp([View Tickets Report])
    C([Calculate Price])
    Ck([Check Balance])
    Vd([Check Ticket Validity])
    D([Check Duplicate Station])
  end
  P --- R & L & B & V & Pr
  A --- L & Rc & St & Rp
  B -. include .-> C
  B -. include .-> Ck
  Pr -. include .-> Vd
  St -. include .-> D
```

### Class diagram

A simplified view of the domain classes and their main attributes.

```mermaid
classDiagram
  direction LR
  class AbstractPerson {
    <<abstract>>
    personId
    fullName
    email
  }
  class User {
    balance
  }
  class Admin
  class Station {
    name
    code
  }
  class Fare {
    ticketClass
    price
  }
  class Ticket {
    ticketNumber
    travelDate
    ticketClass
    tripType
    totalPrice
    status
  }
  class Receipt {
    fileName
    printedAt
  }
  class BalanceLog {
    amount
    balanceBefore
    balanceAfter
    date
  }
  class Report {
    dateFrom
    dateTo
    totalTickets
    totalMoney
  }
  class ExportRecord {
    fileName
    exportedAt
  }
  AbstractPerson <|-- User
  AbstractPerson <|-- Admin
  User "1" --> "0..*" Ticket : books
  User "1" --> "0..*" BalanceLog
  Admin "1" --> "0..*" BalanceLog : recharges
  Ticket "1" --> "0..*" Receipt
  Station "1" <-- "0..*" Ticket : source, destination
  Station "1" <-- "0..*" Fare : source, destination
  Admin ..> Report : uses
  Report "1" --> "0..*" ExportRecord
```

### Entity-relationship diagram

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

### Activity diagram: booking a ticket

```mermaid
flowchart TD
  start((Start)) --> choose[Choose stations, trip type and class]
  choose --> same{Same station?}
  same -- Yes --> warn[Show warning] --> choose
  same -- No --> price[Show total price]
  price --> confirm{Confirm?}
  confirm -- Decline --> stop((End))
  confirm -- Yes --> enough{Enough balance?}
  enough -- No --> low[Show missing amount] --> stop
  enough -- Yes --> pay[Deduct balance and create ticket]
  pay --> show[Show ticket] --> stop
```

### Sequence diagram: booking a ticket

```mermaid
sequenceDiagram
  actor P as Passenger
  participant UI as Booking page
  participant F as book_ticket()
  participant DB as Database
  P->>UI: Choose trip and confirm
  UI->>F: source, destination, trip type, class, request id
  F->>DB: Lock passenger row, read balance
  F->>DB: Read fare
  F->>F: Calculate price on the server
  alt Balance is enough
    F->>DB: Deduct balance, insert ticket
    F-->>UI: Ticket and new balance
    UI-->>P: Show ticket
  else Low balance
    F-->>UI: low_balance and missing amount
    UI-->>P: Show message, nothing charged
  end
```

### Sequence diagram: recharging a balance

```mermaid
sequenceDiagram
  actor A as Admin
  participant UI as Recharge page
  participant F as recharge_balance()
  participant DB as Database
  A->>UI: Search passenger
  UI-->>A: Name and current balance
  A->>UI: Enter amount and confirm
  UI->>F: user id, amount
  F->>F: Check admin role and amount
  F->>DB: Update balance
  F->>DB: Insert BalanceLog row
  F-->>UI: New balance
  UI-->>A: Success message and history
```

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI["Presentation<br/>React, Tailwind, shadcn/ui"]
    3D["3D scene<br/>three.js"]
  end
  subgraph Server
    SSR["TanStack Start<br/>rendering and session"]
  end
  subgraph Cloud["Lovable Cloud"]
    Auth["Hosted sign-in"]
    Fn["Business logic<br/>SQL functions"]
    DB[("PostgreSQL<br/>row level security")]
  end
  UI --> SSR
  SSR --> Auth
  UI --> Fn
  Fn --> DB
  UI -- read only --> DB
```

The design follows the SRS **boundary, control, entity** structure: pages collect input, database functions apply the business rules, and tables store the entities.

### Project structure

```text
src/
  routes/        pages (_user = passenger, _admin = admin)
  components/    shared UI
  lib/           configuration, validation, API calls, 3D scene
  test/          unit and routing tests
drizzle/         database schema and migrations
public/brand/    logo files
docs/            screenshots
```

## Security

The misuse cases of the SRS (M1 to M10) drive these protections.

| Misuse case | Protection | Status |
|---|---|---|
| M1 Guess password | Account lock after failed attempts | Not implemented in the app |
| M2 Steal credentials | Passwords are handled by the hosted sign-in, not stored in app tables | Delegated |
| M3 Malicious input | Validation in the forms and in the database functions | Implemented |
| M4 Fake accounts | E-mail confirmation on the hosted sign-in step | Delegated |
| M5 View others' tickets | Row level security and ownership checks | Implemented |
| M6 Forge or reuse a ticket | Random ticket numbers and validity check | Implemented |
| M7 Tamper with price | Price is calculated inside the database | Implemented |
| M8 Fake recharge | Admin role check, recharge log, no self-recharge | Implemented |
| M9 Unauthorised admin access | Roles kept in a separate table and checked on the server | Implemented |
| M10 Duplicate station | Case-insensitive check on name and code | Implemented |

## Getting started

Requires [Bun](https://bun.sh).

```sh
git clone https://github.com/MostafaAI10/goo-bye.git
cd goo-bye
bun install
bun run dev      # local server
bun run build    # production build
```

The `.env` file holds only the public client settings. Never commit secret keys.

## Testing

```sh
bun run test
```

19 automated tests cover validation rules, routing and role guards, dashboard calculations, the travel date, receipt text and the 3D train's shape.

## Demo script

About 5 minutes.

1. Register a passenger and confirm the e-mail.
2. As admin, open **Recharge balance**, find the passenger and add 100.
3. As the passenger, book a **Return**, **First class** ticket.
4. Open **My tickets**, then print or download the receipt.
5. As admin, add a station.
6. Show the dashboard charts, then export the **Tickets report** as CSV.

The first admin is set in the database migration (the project owner's account). Sample stations: Central, North Gate, Riverside, Airport, Old Town, Harbour.

## Known gaps against the SRS

- **Password and account lock (REG-1, REG-2, LOG-2 to LOG-6, SEC-1, SEC-2).** The password is entered on Lovable's hosted sign-in step. The app does not check the password rule or count failed attempts: `failedAttempts` and `lockedUntil` are not used.
- **Database engine.** The SRS script targets MySQL; the running application uses PostgreSQL with the same table and column names.
- **New stations have no fares.** As the SRS assumes (A-5, STN-5), fares are loaded in the database, so a station added in the app cannot be booked until its fares are added.

## Team

| Name |
|---|
| Mostafa Abdelhamed |
| Steven Wael Karam |
| Youssef Gamal Mohamed |
| Seifeldin Amr |

---

<sub>Connected to <a href="https://lovable.dev/projects/ef9f794d-1789-4ffe-aed3-cdf129afdb0a">Lovable</a>: commits on the main branch sync to the editor. Do not force push or rewrite pushed history (see <code>AGENTS.md</code>).</sub>

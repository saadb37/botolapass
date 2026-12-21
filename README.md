# BotolaPass

BotolaPass is a ticketing platform project split into two espaces:

- **Espace Supporter (client)**: account, match catalogue, seat zone selection, payment, tickets/QR.
- **Espace Administrateur**: stadiums, zones, matches, orders, users, dashboard.

## Project structure

```text
botolapass/
  client/
    src/
      api/                     # axios instance + one file per resource
      context/                 # AuthContext
      components/              # shared UI (Navbar, ProtectedRoute, Loader ...)
      pages/
        supporter/             # Developer A
        admin/                 # Developer B
      routes/                  # router config
  server/
    src/
      config/                  # db.js, env.js
      models/                  # User, Stadium, Zone, Match, Order, Payment, Ticket
      middlewares/             # auth.js, role.js, validate.js, errorHandler.js
      routes/                  # auth, matches, orders, payments, tickets, admin/*
      controllers/
      services/                # business logic (stock, QR, H-4, stats)
      utils/                   # qr.js (HMAC), ctmReference.js
      seed/                    # seed.js
    .env.example
  docs/                        # UML, api-contract.md, postman collection
  README.md
```

## Getting started

### Server

```bash
cd server
npm install
cp .env.example .env   # then fill MONGO_URI / secrets
npm run dev
```

Server runs on `http://localhost:5000` (default).

### Client

```bash
cd client
npm install
npm run dev
```

Client runs on `http://localhost:5173` (default).

## Git workflow

- `main`: stable/demo-ready code only.
- `develop`: integration branch.
- Feature branches: `feature/<espace>-<topic>` (e.g. `feature/supporter-auth`).
- Open PRs into `develop`, get review, squash merge.


## Demo data and logins

```bash
cd server && npm run seed
```

All demo accounts use the password `password123`:

- Admin: `admin@botolapass.ma` (opens the administrator space at `/admin`)
- Supporters: `yassine@example.com`, `sara@example.com`

The seed creates matches relative to the current time, including one that kicks off in about 3 hours so the H-4 QR rule is already unlocked.

## Interface

- **Supporter space**: home, match catalogue with filters, match page with an interactive stadium map, checkout with a 15-minute hold, tickets with a locked QR until H-4, account and order history.
- **Administrator space** (`/admin`): dashboard, matches, stadiums and zones, orders, users.
- Fonts (Big Shoulders Display, Hanken Grotesk) are self-hosted through `@fontsource-variable`, so the client needs no external font service.
- Stock is counted per match and per zone, so two matches in the same stadium never share seats.

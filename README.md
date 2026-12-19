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

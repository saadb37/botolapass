# BotolaPass

BotolaPass is a ticketing platform project split into two espaces:

- **Espace Supporter (client)**: account, match catalogue, seat zone selection, payment, tickets/QR.
- **Espace Club**: each club has its own account, one stadium, its own matches and its own sales.
- **Espace Administrateur** (federation): creates the club accounts and sees the whole platform.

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

- Super-admin: `admin@botolapass.ma` (opens `/admin`)
- Clubs (open `/club`): `raja@botolapass.ma`, `wydad@botolapass.ma`, `far@botolapass.ma`, `fus@botolapass.ma`, `berkane@botolapass.ma`, `irtanger@botolapass.ma`, `safi@botolapass.ma`, `mas@botolapass.ma`, `hassania@botolapass.ma`, `tetouan@botolapass.ma`
- Supporters: `yassine@example.com`, `sara@example.com`

The seed creates matches relative to the current time, including one that kicks off in about 3 hours so the H-4 QR rule is already unlocked.

## Interface

- **Supporter space**: home, match catalogue with filters, match page with an interactive stadium map, checkout with a 15-minute hold, tickets with a locked QR until H-4, account and order history.
- **Club space** (`/club`): dashboard with the club's own sales, its home matches (only the home club can create them, always in its own stadium), its stadium with zones, prices and seat counts, its orders and its customers. A club can never read or change another club's data: every route filters on the club of the logged-in account.
- **Club logos**: the 10 official Moroccan crests are bundled in `client/src/assets/teams/` and imported into the client build, so they render automatically for those clubs even before seeding the database. A logo uploaded by the super-admin (Clubs page) or by the club itself (Mon stade) overrides the bundled crest; it is resized in the browser and shown everywhere a team appears. Other teams without a logo get a monogram crest in their colours.
- **Super-admin space** (`/admin`): creates, edits, disables and resets the password of club accounts (one stadium per club), sees the statistics grouped club by club, all matches (close or remove) and orders. The super-admin never sees supporters: no supporter list, and orders show the selling club instead of the buyer. A club logo is required when creating a club.
- Fonts (Big Shoulders Display, Hanken Grotesk) are self-hosted through `@fontsource-variable`, so the client needs no external font service.
- Stock is counted per match and per zone, so two matches in the same stadium never share seats.

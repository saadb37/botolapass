# BotolaPass API Contract

Base URL: `/api/v1`
All responses are JSON.

## Response formats

### Success
```json
{ "success": true, "data": {} }
```
Lists may also return: `page`, `limit`, `total` when paginated.

### Error
```json
{ "success": false, "message": "...", "errors": [{ "field": "fieldName", "message": "..." }] }
```
Use correct HTTP status codes: `400`, `401`, `403`, `404`, `409`.

## Auth
- Header: `Authorization: Bearer <jwt>`
- JWT payload: `userId`, `role`
- Expiry: e.g. `7d`

## Enums
- **Order**: `PENDING`, `CONFIRMED`, `FAILED`, `CANCELLED`, `EXPIRED`
- **Match**: `SCHEDULED`, `OPEN`, `CLOSED`, `FINISHED`
- **Role**: `USER`, `ADMIN` (super-admin), `CLUB` (one club account; `user.club = {id,name,short}`)

## Matches (public) — changes
- `GET /matches?upcoming=true&limit=N` — `upcoming=true` keeps `kickoffAt >= now`; `limit` caps the result count. Other filters unchanged (`competition`, `city`, `date`, `team`, `status`).
- `GET /matches` and `GET /matches/:id` items now include `capacity` (sum of zone capacities) and `remaining` (sum of remaining seats across zones). Zones keep `_id, name, priceMAD, capacity, remaining, gate`.

## Orders — new
- `POST /orders/:id/cancel` (auth, owner only) — only `PENDING` orders. Sets order `CANCELLED` and its payment `FAILED`. `200 { order, payment }`; `400` if not PENDING; `404` if not found.

## Admin (`/admin`, auth + role `ADMIN`; `401`/`403` otherwise)
Order item (`AdminOrder`): `{ _id, status, quantity, unitPriceMAD, totalMAD, createdAt, expiresAt, user:{_id,name,email,phone}, match:{_id,homeTeam,awayTeam,competition,kickoffAt}, zone:{_id,name}, payment:{reference,agencyCode,status,paidAt}|null }`

- `GET /admin/stats` → `{ revenueMAD, ticketsSold, ordersTotal, ordersByStatus:{PENDING,CONFIRMED,FAILED,CANCELLED,EXPIRED}, upcomingMatches, usersCount, fillRate (0-100, 1 decimal), salesByDay:[{date:"YYYY-MM-DD",tickets,revenueMAD}] (last 14 days UTC, zero days included, chronological), topMatches:[{_id,homeTeam,awayTeam,competition,kickoffAt,sold,capacity,fillRate,revenueMAD}] (max 5 upcoming, by revenue), recentOrders:[AdminOrder] (last 8) }`. Revenue/tickets/fill rate count `CONFIRMED` orders only.
- `GET /admin/matches?search=&status=` → all matches, newest kickoff first: `{ _id, competition, homeTeam, awayTeam, kickoffAt, status, stadium:{_id,name,city}, sold, capacity, fillRate, revenueMAD }`. `search` = home/away team, case-insensitive.
- `PUT /admin/matches/:id` `{ competition?, awayTeam?, kickoffAt?, status? }` → match. Home team, stadium and club cannot be changed. `404` if not found.
- `DELETE /admin/matches/:id` → `{ archived:true }` (match set to `CLOSED`, if any order references it) or `{ deleted:true }`.
- `GET /admin/clubs` → `[{ _id, name, short, isActive, email, stadium:{name,city,address}, capacity, matchesCount, sold, revenueMAD }]`
- `POST /admin/clubs` `{ name, short?, email, password, stadium:{name,city,address?} }` → `201` club. Creates the club, its single stadium with starter zones Nord/Sud/Centrale, and its `CLUB` login. `409` duplicate name or email.
- `PUT /admin/clubs/:id` `{ name?, short?, email? }` (renaming also renames `homeTeam` on its matches). `PATCH /admin/clubs/:id/status` `{ isActive }` (also disables the login). `POST /admin/clubs/:id/reset-password` `{ password }`.
- `GET /admin/stats` also returns `byClub:[{_id,name,short,sold,revenueMAD}]`.
- The super-admin cannot create matches (`POST /admin/matches` does not exist); it can read, edit status or remove them.
- `GET /admin/orders?status=&search=&page=1&limit=20` → `{ success, data:[AdminOrder], page, limit, total }`, newest first. `search` = user name/email/phone or payment reference (limit max 100).
- `GET /admin/users?search=` → `[{ _id, name, email, phone, cin, role, isActive, createdAt, ordersCount, ticketsCount }]` (no password).
- `PATCH /admin/users/:id/status` `{ isActive:boolean }` → updated user (no password). `400` if targeting yourself or non-boolean; `404` if not found.

## Club (`/club`, auth + role `CLUB`; `401`/`403` otherwise)
Everything is scoped to the club of the logged-in account (`user.club`); another club's ids answer `404`.

- `GET /club/me` → `{ club:{_id,name,short}, stadium:{_id,name,city,address}, zones:[{_id,name,priceMAD,capacity,gate}], capacity }`
- `PUT /club/stadium` `{ name?, city?, address? }` → same shape as `/club/me`. A club has exactly one stadium.
- `POST /club/zones` `{ name, priceMAD, capacity, gate? }` → `201`. `PUT /club/zones/:id` (`409` if capacity is lower than seats already sold or held for one match). `DELETE /club/zones/:id` (`409` if orders reference it). Changes refresh `minPriceMAD` of the club's matches.
- `GET /club/stats`, `GET /club/orders` → same shapes as `/admin/stats` and `/admin/orders`, restricted to the club's matches (no `byClub`; `usersCount` = distinct customers).
- `GET /club/matches`, `PUT /club/matches/:id`, `DELETE /club/matches/:id` → as admin, own matches only.
- `POST /club/matches` `{ competition, awayTeam, kickoffAt, status? }` → `201`. `homeTeam` is the club's name and `stadium` is the club's stadium, both set by the server. `400` if the opponent is the club itself.
- `PUT /club/logo` `{ logo }` → profile. `logo` = PNG/JPEG/WebP data URL or https link, 600 KB max, `""` clears it. The super-admin sets it with `logo` on `POST`/`PUT /admin/clubs`.
- `GET /club/customers?search=` → `[{ _id, name, email, phone, ordersCount, ticketsCount, spentMAD, lastOrderAt }]` for supporters who ordered on the club's matches (no CIN).

## Clubs (public)
- `GET /clubs` → `[{ _id, name, short, logo, city }]` of active clubs, used to suggest the opponent when creating a match.

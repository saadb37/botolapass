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
- **Role**: `USER`, `ADMIN`

## Matches (public) — changes
- `GET /matches?upcoming=true&limit=N` — `upcoming=true` keeps `kickoffAt >= now`; `limit` caps the result count. Other filters unchanged (`competition`, `city`, `date`, `team`, `status`).
- `GET /matches` and `GET /matches/:id` items now include `capacity` (sum of zone capacities) and `remaining` (sum of remaining seats across zones). Zones keep `_id, name, priceMAD, capacity, remaining, gate`.

## Orders — new
- `POST /orders/:id/cancel` (auth, owner only) — only `PENDING` orders. Sets order `CANCELLED` and its payment `FAILED`. `200 { order, payment }`; `400` if not PENDING; `404` if not found.

## Admin (`/admin`, auth + role `ADMIN`; `401`/`403` otherwise)
Order item (`AdminOrder`): `{ _id, status, quantity, unitPriceMAD, totalMAD, createdAt, expiresAt, user:{_id,name,email,phone}, match:{_id,homeTeam,awayTeam,competition,kickoffAt}, zone:{_id,name}, payment:{reference,agencyCode,status,paidAt}|null }`

- `GET /admin/stats` → `{ revenueMAD, ticketsSold, ordersTotal, ordersByStatus:{PENDING,CONFIRMED,FAILED,CANCELLED,EXPIRED}, upcomingMatches, usersCount, fillRate (0-100, 1 decimal), salesByDay:[{date:"YYYY-MM-DD",tickets,revenueMAD}] (last 14 days UTC, zero days included, chronological), topMatches:[{_id,homeTeam,awayTeam,competition,kickoffAt,sold,capacity,fillRate,revenueMAD}] (max 5 upcoming, by revenue), recentOrders:[AdminOrder] (last 8) }`. Revenue/tickets/fill rate count `CONFIRMED` orders only.
- `GET /admin/matches?search=&status=` → all matches, newest kickoff first: `{ _id, competition, homeTeam, awayTeam, kickoffAt, status, stadium:{_id,name,city}, sold, capacity, fillRate, revenueMAD }`. `search` = home/away team, case-insensitive.
- `POST /admin/matches` `{ competition, homeTeam, awayTeam, kickoffAt, stadium, status? }` → `201` match (`status` default `SCHEDULED`; `minPriceMAD` from stadium zones). `400` on missing field / bad date / unknown stadium / bad status.
- `PUT /admin/matches/:id` (same fields, all optional) → match. `404` if not found.
- `DELETE /admin/matches/:id` → `{ archived:true }` (match set to `CLOSED`, if any order references it) or `{ deleted:true }`.
- `GET /admin/stadiums` → `[{ _id, name, city, address, zones:[{_id,name,priceMAD,capacity,gate,sold,remaining}], capacity, matchesCount }]`
- `POST /admin/stadiums` `{ name, city, address }` → `201`. `PUT /admin/stadiums/:id`. `DELETE /admin/stadiums/:id` → `{ deleted:true }` (also deletes its zones); `409 "Stadium has matches"`.
- `POST /admin/zones` `{ stadium, name, priceMAD, capacity, gate }` → `201` (`409` duplicate stadium+name). `PUT /admin/zones/:id`. `DELETE /admin/zones/:id` → `{ deleted:true }` (`409` if orders reference it). Zone create/update/delete refreshes `minPriceMAD` of the stadium's matches.
- `GET /admin/orders?status=&search=&page=1&limit=20` → `{ success, data:[AdminOrder], page, limit, total }`, newest first. `search` = user name/email/phone or payment reference (limit max 100).
- `GET /admin/users?search=` → `[{ _id, name, email, phone, cin, role, isActive, createdAt, ordersCount, ticketsCount }]` (no password).
- `PATCH /admin/users/:id/status` `{ isActive:boolean }` → updated user (no password). `400` if targeting yourself or non-boolean; `404` if not found.

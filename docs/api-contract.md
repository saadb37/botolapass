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

## Admin Endpoints (`/api/v1/admin`, role `ADMIN` required)
- `GET /admin/stats` — Dashboard KPIs, orders by status, fill rate per match, daily revenue
- `GET /admin/stadiums` — List stadiums with zones and total capacity
- `POST /admin/stadiums` — Create stadium (`name`, `city`, `address?`)
- `PATCH /admin/stadiums/:id` — Update stadium
- `DELETE /admin/stadiums/:id` — Delete stadium (409 if linked to matches)
- `GET /admin/zones` — List zones (optional `?stadium=`)
- `POST /admin/stadiums/:stadiumId/zones` — Create zone (`name`, `priceMAD`, `capacity`, `gate?`)
- `PATCH /admin/zones/:id` — Update zone (recomputes match `minPriceMAD`)
- `DELETE /admin/zones/:id` — Delete zone (409 if linked to orders)
- `GET /admin/matches` — List matches (filters: `status`, `competition`, `team`, `stadium`, `includeArchived`)
- `POST /admin/matches` — Create match (computes `minPriceMAD` from zones)
- `PATCH /admin/matches/:id` — Update match
- `DELETE /admin/matches/:id` — Archive match (`isArchived: true`, `status: "CLOSED"`)
- `GET /admin/orders` — Paginated orders list (filters: `status`, `match`, `user`, `search`, `page`, `limit`)
- `GET /admin/orders/:id` — Order detail with payment and tickets
- `GET /admin/users` — Paginated users list (filters: `search`, `role`, `isActive`, `page`, `limit`)
- `PATCH /admin/users/:id` — Activate / deactivate user (`{ isActive: boolean }`)

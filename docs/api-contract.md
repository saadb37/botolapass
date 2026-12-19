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
{
  "success": false,
  "message": "...",
  "errors": [{ "field": "fieldName", "message": "..." }]
}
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

## Match object (reference)

```json
{
  "_id": "...",
  "competition": "...",
  "homeTeam": "...",
  "awayTeam": "...",
  "kickoffAt": "2026-01-01T18:00:00Z",
  "status": "OPEN",
  "minPriceMAD": 50,
  "stadium": { "_id": "...", "name": "...", "city": "..." },
  "zones": [
    { "_id": "...", "name": "Nord", "priceMAD": 50, "capacity": 1000, "remaining": 320, "gate": "A" }
  ]
}
```

## Conventions

- **Dates**: ISO 8601 UTC
- **Money**: numbers in MAD
- **Order expiry**: a `PENDING` order expires after X minutes (suggestion: 15) and frees stock. (Confirm and document.)
- **Remaining seats**: `capacity - sum(quantities of CONFIRMED orders + PENDING not expired)`.  
  Implement as one shared service function used by both espaces.

## Endpoints (to be implemented)

- `GET /api/v1/health`
- Auth: `/auth/register`, `/auth/login`, `/auth/me`
- Matches: `/matches`, `/matches/:id`
- Orders: `/orders`
- Payments: `/payments/ctm/confirm`
- Tickets: `/tickets/my`, `/tickets/:id/qr`
- Admin: `/admin/stadiums`, `/admin/zones`, `/admin/matches`, `/admin/orders`, `/admin/users`, `/admin/stats/*`

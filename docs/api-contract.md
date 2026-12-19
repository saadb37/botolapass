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

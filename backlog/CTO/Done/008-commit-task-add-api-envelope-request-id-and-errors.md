# Commit Task 008: Add API Envelope, Request ID, and Error Handling

Status: Completed on 2026-04-10

## Goal

Standardize API response and error contracts so all endpoints share predictable behavior.

## Code To Write

- Add API schema utilities:
  - `src/backend/app/schemas/envelope.py` for success and error envelope models.
  - `src/backend/app/schemas/error.py` for error code and detail payload models.
- Add middleware:
  - `src/backend/app/middleware/request_id.py` to generate and attach request_id.
- Add exception handling:
  - `src/backend/app/errors/http_handlers.py` for global exception-to-envelope translation.
- Update `src/backend/app/main.py` to register middleware and handlers.
- Add tests:
  - `src/backend/tests/test_error_envelope.py`
  - `src/backend/tests/test_request_id_middleware.py`

## Acceptance Criteria

- All handled errors return `{ data: null, meta: { request_id }, error: ... }`.
- Success routes can return `{ data, meta, error: null }` consistently.
- request_id is present in response meta and response headers.

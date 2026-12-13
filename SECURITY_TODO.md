# Security TODO

Findings from the server-side review of `api/src` (2026-12-12). Work top to bottom;
each item is independent unless noted. Update the checkbox and the progress line
when an item ships.

**Progress: 2 / 16 fixed**

Legend: `[x]` fixed · `[~]` partial · `[ ]` open

---

## P0 — exploitable now

- [x] **SEC-01 — Anonymous payment ledger dump**
  - Where: `GET /api/v1/payments` (`modules/payment/payment.controller.ts`)
  - Risk: anyone could read every payment record (transaction ids, amounts, booking ids, validation ids).
  - Fix shipped: session required; `ADMIN` only (`401` / `403`).
  - Done when: anonymous → `401`, passenger/operator → `403`, admin → `200`. *(verified; pending commit)*

- [ ] **SEC-02 — Payment gateway credentials written to logs**
  - Where: `POST /api/v1/payments/init` in `modules/payment/payment.routes.ts` logs `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASS`, live flag; provider response is also logged.
  - Risk: credential theft from log access; store takeover.
  - Action: delete the credential logs, redact the provider-response log, then **rotate `SSLCOMMERZ_STORE_PASS`** (treat the current one as leaked).
  - Done when: no secret values appear in logs and the store password has been rotated.

- [ ] **SEC-03 — Unauthenticated scratch aggregation route**
  - Where: `GET /api/v1/payments/agg` in `modules/payment/payment.routes.ts`
  - Risk: no auth; joins `bookings` with the `user` collection, so fixing the current typos (`foreignFiled`, `$unwide`, `$addFeilds`) would expose emails/names/bookings anonymously. Currently returns `500`.
  - Action: delete the route (move any real reporting into `admin.service` behind `ADMIN`).
  - Done when: route is gone and a `404` is returned.

- [x] **SEC-04 — Checkout initiation was anonymous and unowned**
  - Where: `POST /api/v1/payments/init` in `modules/payment/payment.routes.ts`
  - Risk: anyone could create gateway sessions for any `bookingId`, enumerate bookings via 404-vs-200, and re-init paid bookings.
  - Fix shipped: session required; passengers limited to their own booking (`404` otherwise); staff may init any booking; non-`PENDING_PAYMENT` booking → `409 BOOKING_NOT_PENDING`. *(verified; pending commit)*

---

## P1 — high, before payments are trusted

- [ ] **SEC-05 — Checkout transaction id is generated and discarded**
  - Where: `/payments/init` creates `tran_id = txn_${randomUUID()}` but never persists it.
  - Risk: no callback can be correlated to the booking; breaks the documented idempotency key. Enables replay/double-confirm once success handling exists.
  - Action: store the generated `providerTransactionId` on the booking before calling the provider; reuse it for retries.
  - Done when: `bookings.providerTransactionId` matches the `tran_id` sent to SSLCommerz.

- [ ] **SEC-06 — `POST /payments/success` verifies nothing**
  - Where: `modules/payment/payment.routes.ts` (`/success` handler)
  - Risk: `validate()` is not awaited; no `tran_id`, amount, currency, or hash verification; redirects to a "Payment successful" page. No write today, free tickets the moment a write is added.
  - Action: verify provider hash + correlate `tran_id` + amount + currency, no user session, idempotent (see `API_DESIGN.md` §4.4).
  - Done when: an unverified or mismatched callback produces no state change and a `401 PROVIDER_VERIFICATION_FAILED`.

- [ ] **SEC-07 — Configured IPN endpoint does not exist**
  - Where: `/payments/init` advertises `/api/v1/payments/sslcommerz/ipn`; no route is registered.
  - Risk: provider IPNs `404`, so real successful payments are never recorded.
  - Action: implement the IPN route per `API_DESIGN.md` §4.4.
  - Done when: a provider notification reaches the handler and records payment success exactly once.

- [ ] **SEC-08 — Missing unique index on `payments.providerTransactionId`**
  - Where: `modules/payment/payment.model.ts` (no index; `COLLECTION_SCHEMAS.md` §3.3 requires one).
  - Risk: duplicate/replayed callbacks create duplicate payment records and double-confirm.
  - Action: create the unique index idempotently, like `bookingsCollection` does.
  - Done when: duplicate insert fails and is handled as a `200` no-op.

- [ ] **SEC-09 — Unawaited provider promises / no timeout**
  - Where: `/payments/success` (`validate()` not awaited) and `/payments/init` (`.then()` with no `.catch()`).
  - Risk: unhandled rejection can crash the process or hang the request.
  - Action: `await` inside `try/catch`, add a provider timeout, return a structured error.
  - Done when: provider failure yields a clean `502`/error response and no unhandled rejection.

- [ ] **SEC-10 — Passenger booking data sent to Google Gemini**
  - Where: `modules/chat/chat.lookup.ts` → `chat.routes.ts` (`LIVE DATA CONTEXT`)
  - Risk: booking references, transaction ids, passenger names leave the infrastructure to a third-party model.
  - Action: privacy-policy/consent decision; minimize fields per question; document retention.
  - Done when: an approved data-sharing statement exists and the prompt only carries the fields needed.

---

## P2 — medium / hardening

- [ ] **SEC-11 — Rate limiting is effectively absent**
  - Where: only `/api/v1/chats` has a limiter, and it is in-memory at 60/hour **per instance**.
  - Risk: sign-in brute force, booking spam, payment-init spam, unbounded `GET /payments`.
  - Action: add coarse limits keyed by user/IP for `/api/auth/*`, `POST /bookings`, `/payments/init`, and chat; confirm Better Auth's own limiter in production.
  - Done when: burst testing returns `429` and normal usage is unaffected.

- [ ] **SEC-12 — Chat message accepted in the query string**
  - Where: `GET /api/v1/chats/general?message=…`, `GET /api/v1/chats/stream?message=…`
  - Risk: user text/PII in access logs, proxy logs, browser history; a `GET` with billable side effects.
  - Action: use `POST` only (or SSE over `POST`).
  - Done when: message text never appears in a URL.

- [ ] **SEC-13 — Auth config defaults are localhost-only**
  - Where: `config/auth.ts` (`baseURL` defaults to `http://localhost:3000`, localhost-only `trustedOrigins`).
  - Risk: if production env vars are missing, cookies may not be `Secure`, origin checks target the wrong host, auth flows weaken.
  - Action: verify `BETTER_AUTH_URL`, `TRUSTED_ORIGINS`, `BETTER_AUTH_SECRET` per environment; require https in production.
  - Done when: a production session cookie is `Secure`, `HttpOnly`, `SameSite`, and cross-origin requests are rejected.

- [ ] **SEC-14 — Log hygiene and account policy**
  - Where: payment routes log request bodies and provider responses (`payment.routes.ts`); Better Auth has no project-level email-verification/password policy.
  - Risk: PII/protocol data in logs; unverified accounts.
  - Action: remove or redact request/provider logs; decide email verification and password rules.
  - Done when: logs contain no bodies, emails, ids, or secrets; account policy is documented.

- [ ] **SEC-15 — Missing HTTP hardening and error handling**
  - Where: `app.ts`, `modules/availability/availability.route.ts`
  - Risk: `x-powered-by` leaks Express; no security headers; no centralized error handler (dev stack traces when `NODE_ENV` is unset); public placeholder routes ship.
  - Action: add `helmet` (or equivalent headers), disable `x-powered-by`, add one error handler, remove the `availability` stubs.
  - Done when: headers are set, errors return the standard envelope, stubs are gone.

- [ ] **SEC-16 — API docs not updated**
  - Where: `docs/api/API_DESIGN.md` §4.3, `docs/api/openapi.yaml`
  - Risk: permission matrix lacks `GET /payments` and `POST /payments/init`; chat endpoints undocumented, so future changes can silently weaken access.
  - Action: add the new rows/endpoints and role rules.
  - Done when: docs match implemented behavior.

---

## Change log

| Date | Item | Note |
|---|---|---|
| 2026-12-12 | SEC-01 | Admin-only `GET /payments`; verified 401/403/200 |
| 2026-12-12 | SEC-04 | Session + ownership + `PENDING_PAYMENT` on `/payments/init`; verified |
| 2026-12-12 | — | Review recorded; 14 items opened |

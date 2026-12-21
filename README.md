# Waypoint — Travel Booking Playwright Automation
Original synthetic flight search and booking application with Playwright + TypeScript cross-browser tests and REST API contracts. No real airlines, booking, payment, or customer data. Inventory is intentionally isolated per browser session for deterministic tests.

## Run
Node.js 22+ recommended.
```bash
npm install
npx playwright install --with-deps
npm run test:api
npm test
npm run report
```
For the storefront alone run `npm start` and visit http://127.0.0.1:4180.

## Structure
- `tests/search.spec.ts`: catalog filters and route validation
- `tests/booking.spec.ts`: reservation, required fields, cancellation
- `tests/journey.spec.ts`: mobile viewport and context isolation
- `pages/travel.page.ts`: reusable page object
- `fixtures/travel.ts`: synthetic typed data
- `contract.test.mjs`: Node REST API checks
- `playwright.config.ts`: Chromium, Firefox, WebKit; HTML/JUnit reports and failure traces
- `.github/workflows/ci.yml`: TypeScript check, API, browser tests, evidence
- `AGENTS.md`: AI-assisted QA guidelines

## Test specifications
| ID | Spec | Scenario and expected result |
|---|---|---|
| TR-01 | search | Route/date finds three flights, sold-out disabled, date change returns correct flight |
| TR-02 | search | Available capacity filter and cheapest fare first, two-passenger price |
| TR-03 | search | No results and same-city route rejected |
| TR-04 | booking | Two-passenger total, confirmation, order history |
| TR-05 | booking | Required traveler fields block submission, no booking created |
| TR-06 | booking | Cancel booking, status changes, seats restored |
| TR-07 | journey | Mobile viewport search and booking |
| TR-08 | journey | Independent contexts do not share bookings |

Each scenario is configured to run on Chromium, Firefox and WebKit (24 browser executions planned). Native API tests cover route/date, passenger bounds, sold-out capacity, price, malformed/invalid booking, booking isolation, cancellation and inventory restoration (4 groups).

## Quality and evidence
Local REST API contract checks: 4 test groups passed. Browser results are established by GitHub Actions, not inferred. CI stores HTML and JUnit reports and failure screenshots, videos, and traces when present.

## Limitations
Synthetic single-session inventory and in-memory data, no real reservation, authentication or payment service, no performance benchmarks or physical mobile tests. Cross-browser projects use desktop engines, and mobile scenario uses a simulated viewport. Original AI-assisted example; review and understand all code before interviews.

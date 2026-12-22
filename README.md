# Waypoint — Travel Booking Playwright Automation

An original synthetic flight-search and booking application demonstrating cross-browser end-to-end automation, API contract testing, maintainable TypeScript page objects, and continuous testing. This is an AI-assisted personal QA portfolio, not an employer application or a real booking/payment platform.

## Verified execution

**28/28 test executions passed (0 failed)** in [GitHub Actions run #3](https://github.com/praveenkumar-sdet/waypoint-travel-playwright-automation/actions/runs/51095774861), commit `31fbb47`. Each of eight UI scenarios ran on three browser engines; four independent Node API test groups also passed.

| Check | Executed | Passed | Failed |
|---|---:|---:|---:|
| Chromium | 8 | 8 | 0 |
| Firefox | 8 | 8 | 0 |
| WebKit | 8 | 8 | 0 |
| REST API contract groups | 4 | 4 | 0 |
| **Total** | **28** | **28** | **0** |

- TypeScript type check: passed.
- Playwright test stage: 44.6 seconds; CI quality job: 2m 29s.
- HTML and JUnit report evidence: [download artifact from run #3](https://github.com/praveenkumar-sdet/waypoint-travel-playwright-automation/actions/runs/51095774861#artifacts).
- [Actions history](https://github.com/praveenkumar-sdet/waypoint-travel-playwright-automation/actions) shows the latest runs and historical fixes. The initial incompatible runner was pinned to Ubuntu 24.04; shared flight-search locators were corrected and readiness assertions added. The verified rerun passed all three engines.

The 100% pass rate applies to this execution, not to all possible application behavior or code coverage.

## Application workflows

Search synthetic flights by origin, destination, date and passenger count; filter available seats; sort by fare; review price; enter traveler details; confirm a simulated reservation; view bookings; cancel and restore seats. Sessions isolate inventory and booking history for deterministic parallel tests.

## Architecture and repository structure

- `tests/search.spec.ts` — Search and filtering scenarios (3)
- `tests/booking.spec.ts` — Booking, validation and cancellation (3)
- `tests/journey.spec.ts` — Mobile viewport and browser-context isolation (2)
- `pages/travel.page.ts` — Page Object Model, shared selectors and readiness assertions
- `fixtures/travel.ts` — Typed synthetic route and traveler data
- `contract.test.mjs` — Native Node.js REST API contract tests (4 groups)
- `index.html` / `server.mjs` — Original UI and HTTP API
- `playwright.config.ts` — Chromium, Firefox, WebKit, parallelism, HTML/JUnit reports and failure traces
- `.github/workflows/ci.yml` — Type check, API checks, browser installation, UI tests and evidence upload
- `AGENTS.md` — AI-assisted QA engineering guidance

## Detailed Playwright test specifications

| ID | Spec | Scenario and actions | Expected assertions |
|---|---|---|---|
| TR-01 | search.spec.ts | Search Hyderabad to Goa on Jan 15; change date to Jan 16 | Three results, sold-out option disabled, $120 fare; one correct result on new date |
| TR-02 | search.spec.ts | Select two travelers, filter available seats and sort by lowest fare | Two bookable flights, wp102 first, $180 total |
| TR-03 | search.spec.ts | Search a date with no flights; then select the same origin and destination | No-results message; invalid route rejected |
| TR-04 | booking.spec.ts | Select flight for two passengers, review price, submit synthetic traveler data | $240 total, confirmed booking, two travelers, correct price and one booking in history |
| TR-05 | booking.spec.ts | Attempt confirmation without mandatory traveler information | Required-field validation, review page stays open, no booking created |
| TR-06 | booking.spec.ts | Book two seats, cancel reservation, search availability again | Cancelled status, repeat cancel disabled, two seats restored and selectable |
| TR-07 | journey.spec.ts | Search and book Hyderabad to Delhi at a 390 × 844 viewport | Successful booking and correct route in history |
| TR-08 | journey.spec.ts | Book in one browser context and open bookings in a separate context | No booking visible in the independent context |

All eight scenarios passed individually in Chromium, Firefox and WebKit. Mobile validation uses a simulated viewport, not a physical device.

## REST API contract coverage

| ID | Test group | Key assertions |
|---|---|---|
| API-01 | Search inventory, capacity, price and sorting | Three results, sold-out item not bookable, available flights sorted wp102 then wp101, two-passenger total 180 |
| API-02 | Invalid and empty search | 400 for same-city route and excessive passenger count, empty array for valid date without flights |
| API-03 | Booking validation, capacity, confirmation and session isolation | 400 missing traveler name, 404 unknown flight, 409 insufficient seats, 201 successful booking, correct total/status, zero remaining seats, isolated booking history and 404 for cancellation from another session |
| API-04 | Cancellation | Cancelled booking, seats restored once, repeat cancellation returns 409, inventory remains unchanged |

The native API tests use isolated cookie-backed clients and an ephemeral local server. Negative conditions and business-rule assertions are separated from the browser workflow tests.

## Run locally

Node.js 22+ recommended. From the repository root:

~~~bash
npm install
npx playwright install --with-deps
npm run test:api
npx tsc --noEmit
npm test
npm run report
~~~

Playwright starts the application automatically. To explore manually, run `npm start` and open http://127.0.0.1:4180. Use `npm run test:ui` for interactive Playwright execution.

## Quality, limitations and responsible AI use

Tests use web-first assertions, isolated contexts, typed fixtures and stable selectors. CI uploads HTML/JUnit reports, screenshots, videos and traces when present. The app uses synthetic session-local inventory and in-memory data only. It does not implement real authentication, reservation or payment systems; there are no performance or accessibility audit results, nor a physical mobile device test. The successful CI run has a non-blocking Actions dependency deprecation warning.

The source is original AI-assisted portfolio work. Use the documented AI guidance to propose test cases, review code and analyze failures, while verifying all suggestions and results. Review and practice this project before discussing it in interviews.

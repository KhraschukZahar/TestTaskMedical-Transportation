# Playwright Test Suite
API & UI test automation using Playwright, TypeScript, and Node.js.

## Setup
- **Requirements:** Node.js v18+, npm v9+
- **Install:** `npm install && npx playwright install`

## Running Tests
- `npm test` - All tests
- `npx playwright test tests/api.spec.ts` - API tests
- `npx playwright test tests/ui.spec.ts` - UI tests

## Configuration
Create `.env`: `ENVIRONMENT=prod` and `HEADLESS="false"` (look .env.example)
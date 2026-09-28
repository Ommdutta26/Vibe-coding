# Subscription Tracker & Renewal Dashboard (MERN)

A personal finance dashboard that aggregates recurring SaaS/streaming
subscriptions, tracks renewal dates, and monitors monthly cash-flow burn. Done as a vibe coded round at Quantiphi

## Stack
- **M**ongoDB + Mongoose
- **E**xpress
- **R**eact
- **N**ode.js

## Project Structure
```
subscription-tracker/
  backend/
    models/Subscription.js      # schema + normalizedMonthlyCost virtual
    utils/costEngine.js         # Cost Uniformity Engine
    utils/dateEngine.js         # Date Intersect Calculator (7-day window)
    routes/subscriptions.js     # REST API incl. toggle endpoint
    server.js
  frontend/
    src/
      components/EntryForm.jsx
      components/MetricsRow.jsx
      components/SubscriptionGrid.jsx
      components/ToggleSwitch.jsx
      App.jsx
      App.css
      api.js
```

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env      # edit MONGO_URI if needed
npm run dev                # or: npm start
```
Requires a running MongoDB instance (local or Atlas) at the URI in `.env`.
Server runs on `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
npm install
npm start
```
Runs on `http://localhost:3000` and calls the API at
`http://localhost:5000/api` (override with `REACT_APP_API_URL` in a
`frontend/.env` file if needed).

## How the requirements map to the code

| Requirement | Implementation |
|---|---|
| Onboarding form (name, cost, cycle dropdown, date picker) | `EntryForm.jsx` |
| Total Monthly Burn Rate card | `MetricsRow.jsx` + `costEngine.js` |
| Upcoming Renewals Alert Count card | `MetricsRow.jsx` + `dateEngine.js` |
| "Renewing Soon" amber badge (within 7 days) | `SubscriptionGrid.jsx` using `isRenewingSoon` from `dateEngine.js` |
| Active/Paused toggle switch | `ToggleSwitch.jsx`, `PATCH /api/subscriptions/:id/toggle` |
| Cost Uniformity Engine (yearly → monthly) | `utils/costEngine.js` (`normalizeToMonthly`), mirrored client-side in `App.jsx` for optimistic updates |
| Date Intersect Calculator | `utils/dateEngine.js` (`daysUntilRenewal`, `isRenewingSoon`) |
| Toggle never deletes; greys out row + excludes cost from burn rate | `SubscriptionGrid.jsx` (`.subscription-row--paused` CSS class) + backend `status` field filtered out of `calculateMonthlyBurnRate` |

## API Reference

| Method | Route | Description |
|---|---|---|
| GET | `/api/subscriptions` | List all subscriptions (enriched) + dashboard metrics |
| POST | `/api/subscriptions` | Create a subscription from the entry form |
| PATCH | `/api/subscriptions/:id/toggle` | Flip Active ⇄ Paused (never deletes) |
| DELETE | `/api/subscriptions/:id` | Hard delete (separate from pausing) |

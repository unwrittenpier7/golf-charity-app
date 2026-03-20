# Golf Charity Subscription Platform API

## Folder Structure

```text
server/
  src/
    config/
    constants/
    middleware/
    modules/
      auth/
      charity/
      draws/
      scores/
      subscriptions/
      winners/
    routes/
    services/
    types/
    utils/
    app.ts
    server.ts
  supabase/
    schema.sql
  package.json
  tsconfig.json
  .env.example
```

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/subscriptions`
- `GET /api/subscriptions/active`
- `PATCH /api/subscriptions/:subscriptionId/cancel`
- `GET /api/scores`
- `POST /api/scores`
- `GET /api/charities`
- `GET /api/charities/preference`
- `PUT /api/charities/preference`
- `GET /api/draws`
- `GET /api/draws/:drawId/results`
- `POST /api/draws`
- `POST /api/draws/:drawId/entries`
- `POST /api/draws/:drawId/execute`
- `GET /api/winners/verify/:drawId`

## Core Logic Notes

- JWT auth is enforced in `src/middleware/authenticate.ts`.
- Active subscription checks are centralized in `src/middleware/requireActiveSubscription.ts`.
- Score FIFO is enforced in `src/modules/scores/score.service.ts` by pruning rows beyond the latest 5.
- Subscription creation includes mock Stripe-style payment creation.
- Draw entries snapshot each user's latest 5 stored golf scores at entry time.
- Draw execution randomly generates 5 unique monthly numbers within the configured score range, compares them against score snapshots, detects exact 3/4/5 matches, and distributes the prize pool with a 40/35/25 split.
- If there is no 5-match winner, the full jackpot tier rolls into the next monthly draw automatically.
- Winner verification reads persisted draw results instead of recalculating them on demand.

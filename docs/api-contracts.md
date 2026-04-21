# API Contracts

## Auth

### POST /api/auth/signup
Request:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "Alex Doe"
}
```
Response 200:
```json
{
  "userId": "uuid",
  "message": "Signup successful. If email confirmation is enabled, verify your email."
}
```
Validation:
- email valid format
- password 8-72 chars
- fullName 2-120 chars

### POST /api/auth/login
Request:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
Response 200:
```json
{
  "userId": "uuid",
  "message": "Login successful"
}
```

### POST /api/auth/logout
Response 200:
```json
{ "message": "Logged out" }
```

## Subscription

### POST /api/subscription/activate
Request:
```json
{ "planType": "monthly" }
```
Response 200:
```json
{
  "subscription": {
    "id": "uuid",
    "user_id": "uuid",
    "plan_type": "monthly",
    "status": "active",
    "expiry_date": "2026-05-20"
  }
}
```
Validation:
- planType in [monthly, yearly]

## Scores

### GET /api/scores
Response 200:
```json
{
  "scores": [
    { "id": "uuid", "value": 34, "score_date": "2026-04-10", "created_at": "..." }
  ]
}
```

### POST /api/scores
Request:
```json
{ "value": 28, "date": "2026-04-20" }
```
Response 200:
```json
{ "scores": [] }
```
Validation:
- value integer 1-45
- date ISO date
Rules enforced:
- max 5 scores retained
- duplicate score date per user rejected (409)
- inactive subscription rejected (403)

## Charity

### GET /api/charities
Response 200:
```json
{
  "charities": [
    { "id": "uuid", "name": "Clean Water Fund", "description": "...", "is_active": true }
  ],
  "selection": {
    "charityId": "uuid",
    "contributionPercentage": 10
  }
}
```

### POST /api/charity-selection
Request:
```json
{
  "charityId": "uuid",
  "contributionPercentage": 15
}
```
Response 200:
```json
{ "message": "Charity selection updated" }
```
Validation:
- charityId UUID
- contributionPercentage 10-100
- active subscription required

## Draw

### GET /api/draw/latest
Response 200:
```json
{
  "draw": {
    "id": "uuid",
    "draw_month": "2026-04-01",
    "numbers": [3, 17, 21, 33, 45],
    "created_at": "..."
  },
  "winners": [],
  "totalWinnings": 0
}
```

### POST /api/winners/proof
Request:
```json
{
  "winnerId": "uuid",
  "proofUrl": "https://example.com/proof.png"
}
```
Response 200:
```json
{
  "winner": {
    "id": "uuid",
    "proof_url": "https://example.com/proof.png",
    "proof_status": "pending"
  }
}
```

### POST /api/draw/run (admin)
Response 200:
```json
{
  "draw": {
    "id": "uuid",
    "draw_month": "2026-04-01",
    "numbers": [3, 17, 21, 33, 45],
    "created_at": "..."
  },
  "winnersCreated": 2,
  "message": "No winners this month"
}
```
Rules:
- one draw per month
- random unique 5 numbers from 1-45
- match tiers: 5 jackpot, 4 tier2, 3 tier3

## Admin

### GET /api/admin/users
Response 200:
```json
{ "users": [] }
```

### GET /api/admin/charities
Response 200:
```json
{ "charities": [] }
```

### POST /api/admin/charities
Request:
```json
{ "name": "Food Relief", "description": "Meal support", "isActive": true }
```
Response 201:
```json
{ "charity": { "id": "uuid", "name": "Food Relief", "description": "Meal support", "is_active": true } }
```

### PATCH /api/admin/charities
Request:
```json
{ "id": "uuid", "isActive": false }
```
Response 200:
```json
{ "charity": { "id": "uuid", "is_active": false } }
```

### GET /api/admin/winners
Response 200:
```json
{ "winners": [] }
```

### PATCH /api/admin/winners
Request:
```json
{ "winnerId": "uuid", "proofStatus": "approved" }
```
Response 200:
```json
{ "winner": { "id": "uuid", "proof_status": "approved" } }
```

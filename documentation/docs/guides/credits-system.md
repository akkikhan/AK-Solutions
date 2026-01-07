---
id: credits-system
title: Credits System
sidebar_label: Credits System
---

# Credits System

## Overview

The credits system manages usage-based billing for AI generations.

## How Credits Work

- New users receive **100 free credits**
- Each AI operation costs a specific number of credits
- Credits can be purchased in packages
- Credits never expire

## Credit Costs

| Operation | Cost |
|-----------|------|
| Text generation | 1 credit |
| Chat message | 1 credit |
| Image generation (standard) | 5 credits |
| Image generation (HD) | 10 credits |
| Voice generation | 2 credits |
| Video generation (5s) | 10 credits |
| Video generation (15s) | 20 credits |
| Video generation (30s) | 40 credits |

## Checking Credits

### Via UI
View your balance in the navbar or Credits page.

### Via API
```bash
GET /api/auth/me

Response:
{ "user": { "credits": 95 } }
```

## Purchasing Credits

| Package | Credits | Price |
|---------|---------|-------|
| Starter | 100 | $5 |
| Basic | 500 | $20 |
| Pro | 1,500 | $50 |
| Enterprise | 5,000 | $150 |

## Credit Deduction Flow

```
User Request → Validate Credits → Process AI → Deduct Credits → Return Result
```

If insufficient credits, API returns 402 error.


# Missing Environment Variables - Development

# Created by Antigravity - 2025-12-30

## Critical Keys (Required for Cloud Providers)

- OPENAI_API_KEY=
- ANTHROPIC_API_KEY=
- ELEVENLABS_API_KEY=
- REPLICATE_API_TOKEN= // For Stable Diffusion / Other models

## Authentication

- NEXTAUTH_SECRET= // Required for NextAuth later
- AZURE_AD_CLIENT_ID=
- AZURE_AD_CLIENT_SECRET=
- AZURE_AD_TENANT_ID=

## Database (Local Defaults are set in docker-compose)

# MONGODB_URI=mongodb://admin:password@localhost:27017/primus?authSource=admin

# REDIS_URL=redis://localhost:6379

## Storage

- AZURE_STORAGE_CONNECTION_STRING=
- AWS_ACCESS_KEY_ID=
- AWS_SECRET_ACCESS_KEY=
- AWS_BUCKET_NAME=

## Payments

- STRIPE_SECRET_KEY=
- STRIPE_WEBHOOK_SECRET=

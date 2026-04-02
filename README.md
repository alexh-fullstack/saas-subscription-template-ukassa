# YooKassa Subscription Template

Demo template for a SaaS pricing page and checkout flow built with `Spring Boot`, `React`, `TypeScript`, and `Vite`.

## Screenshots

### Pricing page

![Pricing page](./screenshots/pricing-page.png)

### Subscription page

![Subscription page](./screenshots/subscription-page.png)

## What this template is

- A local demo for integrating with `YooKassa` test payments
- A reference pricing page with a simple subscription checkout flow
- A starter project for experiments, screenshots, and test-mode validation

## What this template is not

- Not a production-ready billing system
- Not a complete user account platform
- Not a secure long-term storage solution for customer data

The repository keeps only minimal local demo records required for test scenarios, such as customer email, subscription status, `externalPaymentId`, and `paymentMethodId`.

## Modes

- `mock` - UI preview with mock checkout
- `dev` - main local mode for YooKassa test payments
- `prod` - placeholder mode name for demos; still uses local safe defaults

## Quick start

1. Create a local `.env` from [`.env.example`](C:/Users/Alex/Desktop/projects/saas-subscription-template-ukassa/.env.example).
2. Fill in your YooKassa test credentials.
3. Start the template:

```powershell
.\scripts\start-dev.ps1
```

Open:

- Frontend: `http://127.0.0.1:5173`
- Backend: `http://127.0.0.1:8080`

## Scripts

- [`scripts/start-mock.ps1`](C:/Users/Alex/Desktop/projects/saas-subscription-template-ukassa/scripts/start-mock.ps1) - start mock mode
- [`scripts/start-dev.ps1`](C:/Users/Alex/Desktop/projects/saas-subscription-template-ukassa/scripts/start-dev.ps1) - start dev mode with optional `smee-client`
- [`scripts/start-prod.ps1`](C:/Users/Alex/Desktop/projects/saas-subscription-template-ukassa/scripts/start-prod.ps1) - start placeholder prod mode
- [`scripts/smoke-test.ps1`](C:/Users/Alex/Desktop/projects/saas-subscription-template-ukassa/scripts/smoke-test.ps1) - run the main smoke tests

## smee-client

`YooKassa` cannot send webhooks directly to `localhost`, so this template can use `smee-client` for local webhook forwarding.

If `YOOKASSA_WEBHOOK_FORWARD_URL` is set, the dev and placeholder prod scripts start `smee-client` automatically and forward events to:

```text
http://127.0.0.1:8080/api/webhooks/yookassa
```

Example channel:

```text
https://smee.io/your-channel
```

## Smoke tests

Run the main demonstrational checks with:

```powershell
.\scripts\smoke-test.ps1
```

The smoke tests verify:

- all three modes start correctly
- backend config endpoints respond
- frontend responds on port `5173`
- mock checkout returns a mock URL
- dev checkout returns a real YooKassa test checkout URL

## API

- `GET /api/public-config`
- `GET /api/plans`
- `POST /api/checkout`
- `POST /api/webhooks/yookassa`

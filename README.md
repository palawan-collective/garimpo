# MerQato Prospector

**Find prospects. Create personalized website previews. Manage conversations. Close deals.**

An open-source, self-hostable lead management and website prospecting application maintained by **Palawan Collective / MerQato Digital**, adapted for Philippine businesses.

[MerQato Digital](https://merqato.digital) · [Contact support](mailto:agent@merqato.digital)

> Development status: English localization and Philippine adaptation are in progress. This version has not yet passed full build or end-to-end testing. Do not use it for live payments or automated outreach until verified.

## Features

- Business discovery through a locally hosted browser service.
- Sales pipeline and business profiles.
- Import HTML templates and generate personalized website preview links.
- WhatsApp integrations and conversation management, with test mode, sending limits and blocked terms.
- Agent skills and an authenticated REST API.
- Manual GCash checkout in Philippine pesos, with an administrator-configured QR image and manual transfer verification.
- Local SQLite or PostgreSQL storage.

Use authorized contact information and obtain appropriate permission before sending messages. Honor opt-outs and applicable platform terms. Automated sending should remain disabled during testing.

## Local preview

Prerequisite: Node.js 20.19 or newer, compatible with the project's dependencies.

```bash
git clone https://github.com/palawan-collective/garimpo.git
cd garimpo
npm install
npm run dev
```

Open http://localhost:3000 and create your account. Keep integrations and payment details unconfigured during the initial preview. If the port is occupied, use the URL printed by Next.js.

For the guided service setup, run `npm run setup` followed by `npm run tudo`. Business search and QR-based WhatsApp require their companion services.

## GCash

Open **Integrations → Checkout** to upload a PNG or JPEG QR image (maximum 512 KB), enter your account details, or remove an existing image. Until configured, the customer payment screen displays a non-scannable placeholder. Verify the actual transfer independently in your GCash account before marking a payment paid.

See [payment configuration](docs/PH-PAYMENTS.md).

## Database and deployment

| Environment | Database |
| --- | --- |
| Local preview or self-hosted VPS | SQLite, or PostgreSQL |
| Vercel | PostgreSQL (for example Neon) |

Configure `DATABASE_URL` and a strong random `APP_SECRET` for production. Set `APP_URL` to the deployed public address when applicable. Never commit environment files or credentials.

Run `npm run db` to initialize the database after configuring its connection. Run `npm run typecheck` and `npm run build` before deploying. Vercel can host the dashboard; the browser-based discovery and WhatsApp QR services require a separate always-on machine. No production deployment is implied by this README.

## Website previews

Import a single HTML document under **Previews & templates**. The application detects candidate text for dynamic replacements. Existing template keys such as `{{nome}}`, `{{cidade}}`, `{{telefone}}` and `{{whatsapp_link}}` remain compatible. User-defined fields are supported.

## API and agents

Create an individual agent key in **API & keys**. Use the actual API reference at `GET /api/v1` and `/api/v1/openapi.json` with an Authorization: Bearer header. Existing endpoint paths and data identifiers are retained for compatibility.

Bundled agent skills are under `skills/`. English skill-content migration remains in progress.

## Development commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local dashboard |
| `npm run setup` | Guided configuration |
| `npm run tudo` | Dashboard and companion services |
| `npm run db` | Database initialization |
| `npm run typecheck` | TypeScript checks |
| `npm run build` | Production build |
| `npm start` | Serve a successful production build |
| `node --test tests/*.test.mjs` | Run existing unit tests with a compatible Node version |

## License and attribution

MIT licensed. Based on [Garimpo](https://github.com/matheusmongarde/garimpo), copyright (c) 2026 Matheus Mongarde. The original [MIT license](LICENSE) remains intact. MerQato Prospector is the customized distribution maintained by Palawan Collective; it is not affiliated with or endorsed by the upstream author.

© 2026 Palawan Collective / MerQato Digital — modifications and product branding.

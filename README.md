# Shaikh Abdul Baset — Personal Platform & LifeOS Command Center

Personal editorial website, venture portfolio, writings showcase, and private life/business command system engineered by **Shaikh Abdul Baset**.

## Overview

This repository powers two strictly isolated surfaces within a single **Next.js App Router** application:

1. **Public Editorial & Venture Showcase (`/`)**
   - Server-cached (ISR) public profile, venture/project portfolio, experience & education timeline, published essays/articles, and contact links.
   - Multi-language reader interface supporting **20 global languages** (English default, Bengali, Chinese, Hindi, Spanish, Arabic, French, Portuguese, Indonesian, Urdu, Russian, German, Japanese, Turkish, Persian, Malay, Pashto, Uzbek, Swahili, and Vietnamese) with automatic RTL layout support.
   - Zero hardcoded personal or dummy records — all public content is dynamically managed from the private command center.

2. **Private Life & Business Command Center (`/admin`)**
   - Unlisted route hidden from search engines (`robots.txt` + `X-Robots-Tag: noindex, nofollow`) and public navigation.
   - Environment-only password authentication (`ADMIN_PASSWORD`) with IP brute-force rate limiting, timing-safe verification, memory-only Bearer tokens, and 15-minute inactivity auto-logout.
   - Dynamic modular schema engine for Personal, Family, Social, Economic, and Political life domains, plus one-click provisioning of new Business/Project workspaces, multi-currency accounting (`BDT` / `USD`), daily discipline tracking, and Google Drive media management.

## Technology Stack

- **Framework**: Next.js (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4 + Typography (`@custom-variant dark` dual-theme architecture)
- **Database & Storage Bridge**: Google Sheets + Google Drive via self-provisioning Google Apps Script (`apps-script/Code.gs`)
- **Deployment**: Vercel

## Environment Configuration

Copy `.env.example` to `.env.local` for local development or configure the following server-side variables in Vercel Project Settings:

```bash
APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
APPS_SCRIPT_SECRET=your_generated_shared_secret_token
ADMIN_PASSWORD=your_strong_admin_password
SESSION_SECRET=optional_32_byte_hex_session_signing_key
```

> All secrets are read exclusively on the server inside Next.js Route Handlers (`/api/*`) and are never exposed to the browser bundle.

## Automated Google Sheet & Drive Provisioning

1. Create a blank Google Spreadsheet in your Google Account.
2. Open **Extensions → Apps Script**, paste the contents of [`apps-script/Code.gs`](./apps-script/Code.gs), and save.
3. Run the `setupSystem` function once and grant permissions — all required tabs, headers, and Google Drive folders will be created automatically.
4. Copy the `APPS_SCRIPT_SECRET` printed in the Execution Log.
5. Deploy as a **Web App** (`Execute as: Me`, `Who has access: Anyone`) and set `APPS_SCRIPT_URL`, `APPS_SCRIPT_SECRET`, and `ADMIN_PASSWORD` in your environment variables.

## Development

```bash
npm install
npm run dev
```

## License

Copyright © Shaikh Abdul Baset. Released under the [MIT License](./LICENSE.md).

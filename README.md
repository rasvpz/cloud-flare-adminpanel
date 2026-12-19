# Cloud Flare Admin

Responsive Next.js admin interface for the Cloud Flare loyalty program. The customer PWA remains in `cloud-flare-rewards`; this project is a separate application.

## Local development

```sh
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Admin screens

- Overview: member, QR, and points KPIs; scans chart; recent batches and activity.
- Catalog: category and product management, points per scan, featured toggles, and active state.
- QR batches: product selection, configurable batch size, and sequential demo serial ranges.
- Rewards: reward editing, stock and points configuration, active state, and reordering.
- Members: search and tier filtering, member details, transactions, and reason-required sample adjustments.
- Redemptions: status filtering and request status updates.
- Reports: sample performance chart and CSV export.
- Settings: company name, welcome bonus, reward unlock count, and tier thresholds.
- Content: editable Terms and Conditions, Privacy Policy, and Help content.

All records are isolated sample data in `src/lib/admin-demo-data.js`. Changes exist only in the current browser session and are reset on refresh. This milestone does not authenticate administrators or connect to live member data.

QR batch generation reserves sample serial ranges only. Secure QR tokens, PDF sheets, PNG ZIP downloads, image upload persistence, and durable settings/CRUD will be implemented with the backend.

## API configuration

`NEXT_PUBLIC_API_BASE_URL` is the future backend API base URL, configured in `.env.local` from `.env.example`. The shared request helper is `src/lib/api.js`; screens will use it when the backend is available.

## Scripts

- `npm run dev` — start the development server
- `npm run lint` — run ESLint
- `npm run build` — create a production build

# Cloud Flare Admin

The admin UI is a standalone Next.js app. The current dashboard uses sample data from `src/lib/dashboard-data.js`; it does not read or write customer or backend data yet.

## Local development

```sh
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

`NEXT_PUBLIC_API_BASE_URL` is the future backend API base URL. API calls should use the shared `apiRequest` helper in `src/lib/api.js`. The backend and authentication are not part of this UI milestone.

## Scripts

- `npm run dev` — start the development server
- `npm run lint` — run ESLint
- `npm run build` — create a production build

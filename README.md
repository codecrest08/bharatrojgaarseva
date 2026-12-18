This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Database and admin bootstrap

1. Copy `.env.example` to `.env.local`. Replace the MongoDB URI placeholders with your Atlas connection details, and set `AUTH_SECRET` to a random secret (for example, generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`). Keep `.env.local` private; it is ignored by Git.
2. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local`. Choose a strong password; passwords are stored as bcrypt hashes. `AUTH_URL` and `NEXT_PUBLIC_APP_URL` are not required.
3. Run `npm run db:seed-admin` from the project root. This connects to `DB_NAME` (`rojgaar_db` by default), creates any missing model collections and indexes, and creates or synchronizes the configured Super Admin. Existing accounts with the same email, case-insensitively, have their password hash updated and old sessions invalidated. Duplicate case variants stop the operation for manual cleanup.
4. Start the website with `npm run dev` and open `/admin/login`.

The seed command requires a reachable MongoDB URI and does not fall back to local MongoDB. Configure `MONGODB_URI`, `DB_NAME`, `AUTH_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in the deployment platform before running the seed command there. Keep the same `AUTH_SECRET` configured for the running app so existing sessions remain valid. Never expose these server-only values through `NEXT_PUBLIC_*`.

To create the restricted Employer account, run `npm run db:seed-employer` locally. It creates `employer@gmail.com` with the temporary password `1234` by default; set `EMPLOYER_EMAIL` or `EMPLOYER_PASSWORD` to override either value. For production, set `MONGODB_URI`, `DB_NAME`, `EMPLOYER_EMAIL`, and `EMPLOYER_PASSWORD`, then run `npx tsx scripts/seed-employer.ts`. The seed updates only an existing Employer account and refuses to change an account with another role. Employer access is limited to vacancies and events.

Admin login normally validates an active MongoDB account. If MongoDB cannot be reached or the account lookup fails, the server accepts the exact configured `ADMIN_EMAIL` and `ADMIN_PASSWORD` as emergency Super Admin credentials. When MongoDB recovers, that fallback session is checked against the active database account and configured password. A failed last-login timestamp update does not block sign-in. Admin data operations still require MongoDB to be available.

## Vacancy image uploads

Admin vacancy images are uploaded through the authenticated media API and stored as media assets; vacancies keep the media reference and secure image URL. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the private local environment and deployment environment. Select Cloudinary as the active storage provider in Admin Settings (or set `DEFAULT_STORAGE_PROVIDER=cloudinary` when no provider has been saved). Keep these values server-side and never use `NEXT_PUBLIC_*` for Cloudinary credentials.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

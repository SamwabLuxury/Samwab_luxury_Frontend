# Samwab Web

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · Vitest ·
deployed to Cloudflare Workers with [OpenNext](https://opennext.js.org/cloudflare)

## Getting started

```bash
npm ci
cp .env.example .env.local   # optional: override defaults
npm run dev                  # http://localhost:3000
```

| Script              | Purpose                                                                 |
| ------------------- | ----------------------------------------------------------------------- |
| `npm run dev`       | Start the dev server                                                    |
| `npm run build`     | Build for production into `.next/` (Node)                               |
| `npm start`         | Serve that build with Node                                              |
| `npm run preview`   | Build for Cloudflare and serve it in Cloudflare's own runtime (workerd) |
| `npm run deploy`    | Build for Cloudflare and deploy the worker                              |
| `npm run images`    | Make the AVIF and WebP versions of `public/images` (see Images)         |
| `npm run typecheck` | Run the TypeScript compiler (`next build` leaves type-checking to this) |
| `npm run lint`      | Lint with oxlint (`lint:fix` to auto-fix)                               |
| `npm run format`    | Format with Prettier (`format:check` to verify only)                    |
| `npm test`          | Run the test suite once (`test:watch` for watch mode)                   |
| `npm run check`     | Run typecheck, lint, format check and tests (use in CI)                 |

## Environment

| Variable                             | Where                           | Purpose                                                       |
| ------------------------------------ | ------------------------------- | ------------------------------------------------------------- |
| `NEXT_PUBLIC_DATA_SOURCE`            | `.env.local`, `.env.production` | `mock` (placeholder data) or `api`                            |
| `NEXT_PUBLIC_SITE_URL`               | same                            | The site's address, for canonical links, sitemap and previews |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | same                            | Stripe publishable key (sandbox)                              |
| `SAMWAB_API_ORIGIN`                  | same                            | The Django API that `/api` and `/_allauth` forward to         |
| `SAMWAB_PROXY_SECRET`                | Cloudflare secret only          | Proves to the API that the visitor's address came from us     |

`NEXT_PUBLIC_*` values are built into the browser code, so never put a secret in one.
`.env.production` holds the live, non-secret values and is committed.

## Deploying (Cloudflare Workers)

The worker is `samwab-luxury-frontend` (`wrangler.jsonc`). In Workers Builds:

- **Build command:** `npx opennextjs-cloudflare build`
- **Deploy command:** `npx opennextjs-cloudflare deploy`
- **Secret:** `SAMWAB_PROXY_SECRET` (kept from the previous worker of the same name).

The API must trust the site for CSRF: `DJANGO_CSRF_TRUSTED_ORIGINS` on Render includes
`https://samwabluxury.com`.

## Connecting to the Samwab API

The app runs on placeholder data by default. To use the API instead, set
`NEXT_PUBLIC_DATA_SOURCE=api` in `.env.local` and restart `npm run dev`.

- **Same-site requests.** The API logs in with cookies and has no cross-site (CORS) settings.
  `src/app/api/[...path]` and `src/app/_allauth/[...path]` forward those requests to
  `SAMWAB_API_ORIGIN` (`src/server/forwardToApi.ts`), so the browser sees one site, in
  development and in production alike.
- **Client.** `src/shared/api` handles every call:
  - `apiRequest` sends cookies and the CSRF token, and turns error answers into `ApiError`.
    Decide what to show from `error.code`.
  - `fetchUpTo` follows page cursors.
  - `useQuery` loads and caches data.
- **Per feature.** Each feature keeps the API's shapes in `api/` and maps them onto the types its
  components already use (`toProduct`, `toPieceDetails`, `toDrop`). Components don't know which
  source the data came from.
- **Wired so far** (build E26, "Samwab API: sign-in and the homepage"):
  - **Sign up:** the email (accepting the terms), then the emailed code or "Verify later", then a
    password. She's signed in from the first step.
  - **Sign in:** with an authenticator-code step for two-step accounts, and sign-out. The login
    is restored on reload.
  - **Forgot password:** the emailed code, then a new password, which signs her in.
  - **My Vault:** "Verify your email" and "Finish your profile" (the name; the market stays in the
    browser until the API has a field for it).
  - **Home page:** the open, early-access, upcoming and latest closed drops with their lots; the
    vault tiles, filtering the shop by category, price or "new only" (tiles the API can't filter
    are hidden); and "Join the list".
  - **Shop:** the vault grid, filters and counts.
  - **Piece page:** including sold pieces and the price explainer.
- **Placeholder accounts** (default mode):
  - `amara.bello@example.com` already has an account and takes any password of 8 or more
    characters.
  - `two.step@example.com` asks for an authenticator code after its password.
  - The code `000000` is always wrong.
- **Cold starts.** The API is on Render's free plan, so the first request after a quiet spell
  can take up to a minute.

## Architecture

The code is organised **by feature**, not by file type. Each layer may only depend on the layers below it.

```
src/
├── app/                 Next.js routes only: pages, layouts, metadata, 404 and error pages
│   ├── (site)/          Pages with the site header and footer
│   ├── (focus)/         Checkout and order confirmed (slim header)
│   ├── (bare)/          Sign-in and the printable receipt
│   ├── sell/, bid/      The selling desk and the bid room
│   ├── api/, _allauth/  Forwarding to the Django API
│   └── robots.ts, sitemap.ts
├── shell/               Application shell: wiring only, no business logic
│   ├── screens/         One client module per screen, used by its page
│   ├── providers/       App-wide context providers (one composition root)
│   ├── layouts/         Page chrome (header, footer, shells)
│   ├── errors/          404 and error pages
│   └── styles/          Global CSS and Tailwind theme tokens
├── seo/                 Page titles, descriptions, previews and structured data
├── server/              Server-only code (the API forwarding)
├── features/            One folder per business capability (catalog, drops, shop, piece, bag,
│                        checkout, my-vault, account, sell, bid, notifications, site…)
│       Each feature: components/ · api/ · data/ (placeholder) · model/ · pages/ · index.ts
├── shared/              Reusable, domain-agnostic code
│   ├── ui/              Design-system primitives (Button, Media, Container…)
│   ├── router/          Link, NavLink, useNavigate, useParams… on top of next/navigation
│   ├── lib/             Pure helpers (e.g. `cn`)
│   └── config/          Typed env access and route constants
└── test/                Test setup and an in-memory router for page tests
```

**Dependency rule:** `app → shell → features → shared`. `shared` never imports from `features`,
`shell` or `app`. One feature never imports another feature's internals.

Screens render in the browser. Each page's server code sets its title, description, preview
image and structured data, and answers 404 or redirects with the right HTTP status.

### Conventions

- **Imports:** use the `@/` alias (`@/shared/ui`). Inside a feature, sibling files may use relative imports (`../components/Hero`). Lint blocks anything deeper than one `../`.
- **Feature boundaries:** code outside a feature imports only from its `index.ts` (`@/features/home`). Lint blocks deep imports such as `@/features/home/components/Hero`.
- **Navigation:** import `Link`, `NavLink`, `useNavigate` and friends from `@/shared/router`, never from `next/link` or `next/navigation` directly.
- **Routes:** add paths to `shared/config/routes.ts` and link with `routes.x`, never string literals.
- **Environment:** read config through `shared/config/env.ts`. To choose the data source, compare `process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'` inline, so the unused branch is dropped from the build.
- **Styling:** Tailwind utilities, composed with `cn()` so a caller's `className` overrides defaults. Theme tokens live in `shell/styles/globals.css`.
- **Components:** named exports, one component per file, `PascalCase.tsx`. Non-component modules use `camelCase.ts`.
- **Tests:** colocated as `*.test.tsx`. Test behaviour through roles and labels, not implementation details.

### Adding a page

1. Build the screen in its feature (`pages/`) and export it from the feature's `index.ts`.
2. Add a client module in `src/shell/screens/` that wraps it with `browserOnly`.
3. Add its path to `shared/config/routes.ts`, a `page.tsx` under the right group in `src/app/`
   (with `metadata` or `generateMetadata`), and the route to `src/test/testRoutes.ts`.
   `src/app/routeFiles.test.ts` fails if the pages and the test routes drift apart.

## Home page drop phases

The home page changes shape with the drop's phase (`currentDrop.phase` in
`src/features/drops/data/drops.mock.ts`). To preview a phase, add `?phase=` to the URL:
`teaser`, `early-access`, `live` or `recap`.

## Pages

| Path                                                     | Page                                                                                              | Shell        |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------ |
| `/`                                                      | Home (`?phase=` teaser, early-access, live or recap)                                              | Site         |
| `/shop`                                                  | Shop                                                                                              | Site         |
| `/piece/:id`                                             | Piece                                                                                             | Site         |
| `/bag`                                                   | Bag                                                                                               | Site         |
| `/my-vault`, `/my-vault/:id`                             | My Vault (members only)                                                                           | Site         |
| `/my-vault/:id/verify`                                   | Buyer to verify (members only)                                                                    | Site         |
| `/my-vault/:id/return`                                   | Return (members only)                                                                             | Site         |
| `/verify`                                                | Verify a piece (`?n=` passport number)                                                            | Site         |
| `/trust/:topic`                                          | Trust centre: how-we-check, grading, returns, channels, not-affiliated                            | Site         |
| `/verify/:id`                                            | Custody record (public)                                                                           | Site         |
| `/track`                                                 | Order tracking for guests                                                                         | Site         |
| `/checkout`                                              | Checkout (members only)                                                                           | Focus        |
| `/orders/:id`                                            | Order confirmed                                                                                   | Focus        |
| `/orders/:id/receipt`                                    | Printable receipt                                                                                 | Standalone   |
| `/sell`, `/sell/:step`                                   | Seller desk overview; send a piece in: piece → photographs → condition → price → declare → listed | Selling desk |
| `/bid`                                                   | Bid room (bidders only)                                                                           | Bid room     |
| `/become-seller`, `/become-bidder`                       | Role onboarding                                                                                   | Site         |
| `/vault`, `/journal/:slug`, `/terms`, `/list`, `/status` | Utility pages                                                                                     | Site         |
| `?concierge=open`                                        | Concierge drawer, over any page                                                                   | Any          |
| `/sign-in`                                               | Sign in (any 6-digit code works until auth exists)                                                | Standalone   |

## Shop filters

Vault filters, sort and "Show more" live in the URL (`/shop?designer=Hermès&price=under-1000&show=8`),
so a filtered list can be shared and the member lands where they left off.

## Emails and WhatsApp

`src/features/notifications` holds the six order and return messages (order confirmed, ready to
collect, buyer to verify, return started, claim received, refund sent). Each one exists as email
content and as WhatsApp content, built from a real `Order`.

- `renderEmailHtml(content, { baseUrl })` returns a complete HTML email. It uses tables and inline
  styles only, and every link is absolute. Hand it to any sending service.
- The WhatsApp content maps onto a WhatsApp Business template: an image header, the body, a
  footer and reply buttons.
- To preview all twelve, open [/dev/notifications](http://localhost:3000/dev/notifications)
  while running `npm run dev`. The route only exists in development.

## Images

Every image is a named slot under `public/images/`. Until a file exists, the slot shows a
flat colour close to the photo's dominant tone, so the layout stays intact. Export each
image from Figma and save it at the matching path (JPG, ideally 2× the displayed size):

| Folder               | Files                                                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public/images/hero` | `everyday-classics.jpg`, `teaser.jpg`, `early-access.jpg`, `recap.jpg`                                                                            |
| `…/products`         | One file per product, named by its id in `src/features/catalog/data/products.mock.ts` (e.g. `kelly-28-gold-togo.jpg`, `birkin-30-noir-togo.jpg`). |
| `…/vault`            | `bags.jpg`, `watches.jpg`, `small-leather-goods.jpg`, `under-5000.jpg`, `new-in.jpg`, `back-in-the-vault.jpg`                                     |
| `…/home`             | `authentication.jpg`, `send-a-piece.jpg`, `check-a-passport.jpg`                                                                                  |

Run `npm run images` after adding or replacing a photo. It writes AVIF and WebP versions at
800 and 1600 pixels wide next to each original (`kelly-800.avif`, `kelly-1600.webp`…), never
enlarging, and the preview image `og/samwab.jpg`. Pages offer them through `<picture>`, so each
browser takes the smallest format it reads. Commit the generated files with the original.
Piece photos come from Cloudinary, which picks the format itself; pages offer its 400, 1200 and
2400 pixel sizes.

## Troubleshooting

**Tests fail with "Vitest failed to find the current suite" on Windows.** Your shell opened the folder with a lowercase drive letter (`c:\` instead of `C:\`, which Git Bash does after `cd /c/...`), so Vitest loads two copies of itself. Run the tests from PowerShell or cmd, or `cd` into the folder as `C:/...`.

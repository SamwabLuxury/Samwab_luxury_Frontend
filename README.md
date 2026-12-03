# Samwab Web

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · React Router · Vitest

## Getting started

```bash
npm install
cp .env.example .env.local   # optional: override defaults
npm run dev
```

| Script              | Purpose                                                 |
| ------------------- | ------------------------------------------------------- |
| `npm run dev`       | Start the dev server                                    |
| `npm run build`     | Type-check and build for production into `dist/`        |
| `npm run preview`   | Serve the production build locally                      |
| `npm run typecheck` | Run the TypeScript compiler                             |
| `npm run lint`      | Lint with oxlint (`lint:fix` to auto-fix)               |
| `npm run format`    | Format with Prettier (`format:check` to verify only)    |
| `npm test`          | Run the test suite once (`test:watch` for watch mode)   |
| `npm run check`     | Run typecheck, lint, format check and tests (use in CI) |

## Connecting to the Samwab API

The app runs on placeholder data by default. To use the API instead, set `VITE_DATA_SOURCE=api` in
`.env.local` and restart `npm run dev`.

- **Same-site requests.** The API logs in with cookies and has no cross-site (CORS) settings. The
  dev server therefore forwards `/api` and `/_allauth` to `SAMWAB_API_ORIGIN`, so the browser sees
  one site. Production hosting needs the same forwarding, or the API on a subdomain of the site.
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
├── app/                 Application shell: wiring only, no business logic
│   ├── App.tsx          Root component
│   ├── providers/       App-wide context providers (one composition root)
│   ├── router/          Route tree and router instance
│   ├── layouts/         Page chrome (header, footer, shells)
│   ├── errors/          404 and route-error pages
│   └── styles/          Global CSS and Tailwind theme tokens
│
├── features/            One folder per business capability
│   ├── catalog/         Product model, passport card, custody record, product grids
│   ├── drops/           Drop lifecycle (teaser → early access → live → recap), heroes, countdown
│   ├── home/            Home page: composes drop sections with home-only sections
│   ├── shop/            Shop page: open drop first, then the filterable vault
│   ├── piece/           Piece page: gallery, marks map, pricing, passport & custody
│   ├── bag/             Bag state (shared with the header) and the bag page
│   ├── checkout/        Checkout, order confirmation, printable receipt, orders state
│   ├── my-vault/        Member's holdings and per-piece records
│   ├── account/         Session, sign-in (email + code), account menu, sign-in guard
│   └── newsletter/      "Join the list" sign-up form
│       Each feature: components/ · data/ (mock until APIs exist) · model/ (state, hooks,
│       pure logic) · pages/ · index.ts (its public API)
│
├── shared/              Reusable, domain-agnostic code
│   ├── ui/              Design-system primitives (Button, Badge, Container…)
│   ├── lib/             Pure helpers (e.g. `cn`)
│   └── config/          Typed env access and route constants
│
├── test/                Test setup
└── main.tsx             Entry point
```

**Dependency rule:** `app → features → shared`. `shared` never imports from `features` or `app`. One feature never imports another feature's internals.

### Conventions

- **Imports:** use the `@/` alias (`@/shared/ui`). Inside a feature, sibling files may use relative imports (`../components/Hero`). Lint blocks anything deeper than one `../`.
- **Feature boundaries:** code outside a feature imports only from its `index.ts` (`@/features/home`). Lint blocks deep imports such as `@/features/home/components/Hero`.
- **Barrels:** each `shared/*` folder and each feature exposes an `index.ts`. Export only what others need.
- **Routes:** add paths to `shared/config/routes.ts` and link with `routes.x`, never string literals.
- **Environment:** read config through `shared/config/env.ts`, never `import.meta.env` directly. Only `VITE_`-prefixed variables reach the browser, so never put secrets in them.
- **Styling:** Tailwind utilities, composed with `cn()` so a caller's `className` overrides defaults. Theme tokens live in `app/styles/globals.css`.
- **Components:** named exports, one component per file, `PascalCase.tsx`. Non-component modules use `camelCase.ts`.
- **Tests:** colocated as `*.test.tsx`. Test behaviour through roles and labels, not implementation details.

### Adding a feature

1. Create `src/features/<name>/` with `pages/`, `components/` and an `index.ts`. Add `api/`, `hooks/` or `types.ts` only when the feature needs them.
2. Export the page from `index.ts`.
3. Add its path to `shared/config/routes.ts` and register it in `app/router/routes.tsx`.
4. If a component becomes useful to a second feature, promote it to `shared/ui`.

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
- To preview all twelve, open [/dev/notifications](http://localhost:5173/dev/notifications)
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

## Troubleshooting

**Tests fail with "Vitest failed to find the current suite" on Windows.** Your shell opened the folder with a lowercase drive letter (`c:\` instead of `C:\`, which Git Bash does after `cd /c/...`), so Vitest loads two copies of itself. Run the tests from PowerShell or cmd, or `cd` into the folder as `C:/...`.

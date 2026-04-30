# Contributing to CrazyFisher

Thanks for jumping in.

## Setup

```bash
npm install
cp .env.example .env
npm run db:migrate && npm run db:seed
npm run dev
```

## Branching

- `main` is always deployable.
- Branch from `main` using `feat/<short-name>` or `fix/<short-name>`.
- Open a PR with a short title + bullet list of changes. Screenshots welcome for UI changes.

## Conventions

- **Code style:** Prettier defaults, 2-space indent, no semicolons in JSX comments only.
- **TypeScript first** — no plain JS unless you have a reason.
- **Schemas live in `shared/`** — if you add an API field, edit the zod schema there so both `apps/web` and `apps/api` stay in sync.
- **One concern per PR.** Don’t mix refactor + feature.
- **Run before pushing:**
  ```bash
  npm run typecheck
  npm test
  ```

## Adding a section to the public site

1. Make a new component in `apps/web/src/components/sections/`.
2. Wire its data through `useQuery` in `LandingPage.tsx`.
3. Update the seed + admin tab if it’s editable.

## Reporting bugs

Open an issue with:

- Steps to reproduce
- What you expected
- What actually happened
- Screenshot or stack trace if relevant

## Security

If you find a vulnerability, please **don’t** file a public issue. Email the repo owner directly.

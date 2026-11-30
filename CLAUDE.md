# RepoDocs (web)

A fork of GitDiagram (MIT, Copyright (c) 2024 Ahmed Khaleel); keep his notice in `LICENSE`.

- Next.js app router, React, TypeScript, Tailwind, Bun. Path alias `~` is `src/`.
- `bun run dev` (localhost:3000), `bun run test` (vitest), `bun run check` (lint + typecheck), `bun run build`.
- Branding and links come from `src/lib/site.ts`; the look comes from the tokens and `neo-*` classes in `src/styles/globals.css`.
- Sponsor slots are off unless `NEXT_PUBLIC_SPONSORS_ENABLED=1`.
- Upstream deployment workflows live in `.github/workflows-disabled/`.
- Secrets live in `.env`, never in the repository.

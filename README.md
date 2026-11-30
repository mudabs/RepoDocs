# RepoDocs

Turn a GitHub repository into an interactive architecture diagram. Paste a repository URL; RepoDocs reads its file tree, README and sampled source, and draws the main parts and how they connect. Click a part to open its code.

RepoDocs is based on [GitDiagram](https://github.com/ahmedkhaleel2004/gitdiagram) by Ahmed Khaleel, used under the MIT License. See [LICENSE](LICENSE).

It continues the earlier RepoDocs project (a deterministic, evidence-first documentation tool), whose code, issues and history are now at [mudabs/RepoDocs-Plan](https://github.com/mudabs/RepoDocs-Plan).

## Features

- **Architecture diagrams** of public repositories, with an explanation of the system.
- **Jump to the code**: each component links to its file or directory.
- **Private repositories** with your own GitHub token.
- **Export** as PNG or Mermaid source.
- Optional explainer videos and an MCP server for AI agents (off until configured).

## Run locally

Requires [Bun](https://bun.sh/) 1.3.14+, Node.js 22 or 24, an OpenAI API key, Cloudflare R2 and Upstash Redis. See the [setup guide](docs/dev-setup.md).

```bash
bun install
cp .env.example .env   # fill in the keys; never commit .env
bun run dev            # http://localhost:3000
```

RepoDocs settings in `.env`:

- `NEXT_PUBLIC_SITE_URL`: where the site is served (default `http://localhost:3000`).
- `NEXT_PUBLIC_GITHUB_REPO_URL`: the source repository linked from the header.
- `NEXT_PUBLIC_CONTACT_EMAIL`: the address shown on the support, privacy and terms pages.
- `NEXT_PUBLIC_SPONSORS_ENABLED=1`: shows sponsor slots. The bookings in `src/lib/sponsor-campaign.ts` are inherited from GitDiagram; replace them with your own first.

## Before going public

- Write your own terms and privacy policy (`src/app/terms`, `src/app/privacy`); the current text is inherited.
- Review the inherited long-form pages (compare, guides, reports, advertise), which describe GitDiagram.
- Workflows from upstream, including CI, are kept in `.github/workflows-disabled/` and do not run. CI needs Redis and the TypeScript 7 toolchain before it can be re-enabled.

import type { Metadata } from "next";

import { GITHUB_REPO_URL, SITE_NAME } from "~/lib/site";

export const metadata: Metadata = {
  title: "Self-host",
  description: `Run ${SITE_NAME} on your own machine or server, with your own keys and storage.`,
  alternates: { canonical: "/self-host" },
};

function Code({ children }: { children: string }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--neo-panel))] p-4 font-mono text-sm leading-relaxed">
      <code>{children}</code>
    </pre>
  );
}

function Env({ names }: { names: string[] }) {
  return (
    <ul className="mt-3 grid gap-1 font-mono text-sm sm:grid-cols-2">
      {names.map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}

function Section({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-medium">{heading}</h2>
      <div className="mt-3 space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

export default function SelfHostPage() {
  return (
    <main className="container mx-auto max-w-2xl px-6 py-12 text-[hsl(var(--foreground))]">
      <p className="text-xs font-semibold tracking-[0.2em] text-[hsl(var(--muted-foreground))] uppercase">
        Self-host
      </p>
      <h1 className="mt-2 text-4xl font-medium">Run {SITE_NAME} yourself</h1>
      <p className="mt-4 text-lg leading-relaxed text-[hsl(var(--muted-foreground))]">
        {SITE_NAME} is open source. Run it on your own machine or server and
        your code, keys and diagrams stay in accounts you control. It is one
        Next.js app: the pages and the generation API run in the same process.
      </p>

      <Section heading="What you need">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <a
              href="https://bun.sh/"
              className="neo-link underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Bun
            </a>{" "}
            1.3.14 and Node.js 22 (22.12 or newer) or 24.
          </li>
          <li>An OpenAI API key (or OpenRouter) for writing the diagrams.</li>
          <li>
            A Cloudflare R2 account with two buckets (public and private), where
            diagrams are stored.
          </li>
          <li>An Upstash Redis database, used for rate limits and locks.</li>
          <li>
            Optional: a GitHub personal access token, which raises GitHub&apos;s
            API limits.
          </li>
        </ul>
      </Section>

      <Section heading="1. Get the code">
        <Code>{`git clone ${GITHUB_REPO_URL}.git
cd ${GITHUB_REPO_URL.split("/").pop() ?? "SourceTour"}
bun install
cp .env.example .env`}</Code>
      </Section>

      <Section heading="2. Fill in .env">
        <p>
          <code>.env.example</code> lists every setting with a comment. These
          are the ones a working install needs:
        </p>
        <Env
          names={[
            "OPENAI_API_KEY",
            "R2_ACCOUNT_ID",
            "R2_ACCESS_KEY_ID",
            "R2_SECRET_ACCESS_KEY",
            "R2_PUBLIC_BUCKET",
            "R2_PRIVATE_BUCKET",
            "CACHE_KEY_SECRET",
            "UPSTASH_REDIS_REST_URL",
            "UPSTASH_REDIS_REST_TOKEN",
          ]}
        />
        <p>
          <code>CACHE_KEY_SECRET</code> is any long random string; it keeps
          private diagrams apart. Set <code>NEXT_PUBLIC_SITE_URL</code> to the
          address you serve the site from. Never commit <code>.env</code>.
        </p>
      </Section>

      <Section heading="3. Run it">
        <Code>{`bun run dev          # http://localhost:3000

# or a production build
bun run build
bun run start`}</Code>
        <p>
          Paste a repository into the home page to make its first diagram. On
          your own install, generations use your OpenAI key; the per-IP limits
          in <code>.env.example</code> still apply unless you change them.
        </p>
        <p>
          Once storage is set up, create the browse index (run it once per
          install; the Browse page lists diagrams from it):
        </p>
        <Code>{`bun run browse:create-index`}</Code>
      </Section>

      <Section heading="4. Put it on a server">
        <p>
          The repository includes a <code>Dockerfile</code>. It builds a
          standalone Next.js server that listens on <code>PORT</code> and
          answers health checks at <code>/api/healthz</code>. Settings that
          start with <code>NEXT_PUBLIC_</code> are compiled in, so pass them as
          build arguments.
        </p>
        <Code>{`docker build -t sourcetour \\
  --build-arg NEXT_PUBLIC_SITE_URL=https://your.domain .
docker run --env-file .env -p 3000:3000 sourcetour`}</Code>
      </Section>

      <Section heading="Private repositories">
        <p>
          Anyone can add a GitHub token under <strong>Private Repos</strong>;
          the token is kept in an HttpOnly cookie in their browser and sent with
          each request, never saved on the server. For a &ldquo;Continue with
          GitHub&rdquo; button instead, create a GitHub App and set the{" "}
          <code>GITHUB_CONNECT_*</code> settings described in{" "}
          <code>.env.example</code>.
        </p>
      </Section>

      <Section heading="Optional extras">
        <p>
          Explainer videos and the MCP server for AI assistants are off by
          default. Each needs extra keys and settings, all documented in{" "}
          <code>.env.example</code> and <code>docs/dev-setup.md</code>.
        </p>
        <p>
          Full setup guide and source:{" "}
          <a
            href={GITHUB_REPO_URL}
            className="neo-link underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {GITHUB_REPO_URL.replace(/^https:\/\//, "")}
          </a>
        </p>
      </Section>
    </main>
  );
}

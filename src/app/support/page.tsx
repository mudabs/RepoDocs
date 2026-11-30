import type { Metadata } from "next";

import { TextPage, type TextPageSection } from "~/components/text-page";
import { CONTACT_LINE, GITHUB_REPO_URL, SITE_URL } from "~/lib/site";

export const metadata: Metadata = {
  title: "Support",
  description:
    "Get help with SourceTour, its MCP server and the SourceTour plugin for ChatGPT and Codex.",
  alternates: { canonical: "/support" },
};

const sections: TextPageSection[] = [
  {
    heading: "Contact",
    body: [
      `${CONTACT_LINE[0]!.toUpperCase()}${CONTACT_LINE.slice(1)} with the repository and what went wrong; you'll get an answer from the person who builds SourceTour. Bugs and feature requests are also welcome as issues at ${GITHUB_REPO_URL}.`,
    ],
  },
  {
    heading: "Using SourceTour in ChatGPT and Codex",
    body: [
      'Add the SourceTour plugin, then ask about a public GitHub repository, for example "Show me the architecture of fastapi/fastapi". In ChatGPT the diagram appears in the conversation: drag to move it, pinch or use the buttons to zoom, choose Expand for full screen, and click a component to open its code on GitHub.',
      "The plugin reads diagrams SourceTour has already made. If a repository has none yet, open the link it gives you: this site makes the diagram in about a minute, and the plugin can read it after that. The plugin works with public repositories only and needs no account.",
    ],
  },
  {
    heading: "Other AI assistants",
    body: [
      `Any MCP client can connect to ${SITE_URL}/mcp (streamable HTTP, no sign-in). In Claude Code: claude mcp add --transport http sourcetour ${SITE_URL}/mcp. In Codex: codex mcp add sourcetour --url ${SITE_URL}/mcp.`,
    ],
  },
  {
    heading: "Common questions",
    body: [
      "“Too many SourceTour requests”: each person and network has an hourly allowance; wait a few minutes and try again.",
      `Privacy and deletion requests: see /privacy, or ${CONTACT_LINE}.`,
    ],
  },
];

export default function SupportPage() {
  return (
    <TextPage
      title="Support"
      updated="September 29, 2026"
      sections={sections}
    />
  );
}

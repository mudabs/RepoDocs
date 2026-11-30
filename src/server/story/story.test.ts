import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DiagramGraph } from "~/features/diagram/graph";
import {
  pinnedCommit,
  storyLocation,
  validateStory,
  type StoryOutput,
} from "./story";

const graph: DiagramGraph = {
  groups: [],
  nodes: [
    {
      id: "api",
      label: "API",
      type: "service",
      description: null,
      groupId: null,
      path: "backend/api",
      shape: null,
    },
    {
      id: "web",
      label: "Web",
      type: "frontend",
      description: null,
      groupId: null,
      path: "web/app.tsx",
      shape: null,
    },
    {
      id: "db",
      label: "Database",
      type: "store",
      description: null,
      groupId: null,
      path: null,
      shape: null,
    },
  ],
  edges: [],
};
const shown = ["backend/api/Server.java", "web/app.tsx"];
const fileUrl = (path: string) => `https://github.com/o/r/blob/abc/${path}`;

function output(overrides: Partial<StoryOutput> = {}): StoryOutput {
  return {
    summary: "  A shop.  ",
    steps: [
      {
        title: "Start",
        text: "The web app calls the API.",
        nodeIds: ["web", "api"],
        evidencePaths: ["web/app.tsx"],
      },
      {
        title: "Serve",
        text: "The API answers.",
        nodeIds: ["api"],
        evidencePaths: ["backend/api/Server.java"],
      },
      {
        title: "Store",
        text: "Data is kept.",
        nodeIds: ["db"],
        evidencePaths: [],
      },
    ],
    parts: [
      {
        nodeId: "api",
        text: "Handles requests.",
        evidencePaths: ["backend/api/Server.java"],
      },
      {
        nodeId: "web",
        text: "The page.",
        evidencePaths: ["backend/api/Server.java"],
      },
    ],
    ...overrides,
  };
}

describe("validateStory", () => {
  it("keeps steps and parts that point at real diagram nodes and cites only files the model was shown", () => {
    const story = validateStory({
      output: output({
        steps: [
          ...output().steps,
          {
            title: "Ghost",
            text: "Talks about nothing real.",
            nodeIds: ["invented"],
            evidencePaths: [],
          },
        ],
        parts: [
          ...output().parts,
          { nodeId: "invented", text: "Not a node.", evidencePaths: [] },
          { nodeId: "api", text: "Duplicate.", evidencePaths: [] },
        ],
      }),
      graph,
      shownPaths: shown,
      fileUrl,
    });

    expect(story.summary).toBe("A shop.");
    expect(story.steps.map((step) => step.title)).toEqual([
      "Start",
      "Serve",
      "Store",
    ]);
    expect(Object.keys(story.parts).sort()).toEqual(["api", "web"]);
    expect(story.parts.api!.text).toBe("Handles requests.");
    expect(story.steps[0]!.evidence).toEqual([
      { path: "web/app.tsx", url: fileUrl("web/app.tsx") },
    ]);
  });

  it("drops citations of files the model was not shown", () => {
    const story = validateStory({
      output: output({
        parts: [
          {
            nodeId: "api",
            text: "Uses a secret file.",
            evidencePaths: ["backend/api/Secret.java"],
          },
        ],
      }),
      graph,
      shownPaths: shown,
      fileUrl,
    });
    expect(story.parts.api!.evidence).toEqual([]);
    expect(story.parts.api!.grounded).toBe(false);
  });

  it("calls a part grounded only when it cites one of its own files", () => {
    const story = validateStory({
      output: output(),
      graph,
      shownPaths: shown,
      fileUrl,
    });
    expect(story.parts.api!.grounded).toBe(true);
    expect(story.parts.web!.grounded).toBe(false);
  });

  it("refuses a story with too few steps that point at the diagram", () => {
    expect(() =>
      validateStory({
        output: output({
          steps: [
            {
              title: "Only",
              text: "One step.",
              nodeIds: ["api"],
              evidencePaths: [],
            },
          ],
        }),
        graph,
        shownPaths: shown,
        fileUrl,
      }),
    ).toThrow(/too few steps/);
  });
});

describe("story helpers", () => {
  it("reads the commit a pinned diagram links to, and nothing from a branch link", () => {
    const sha = "1234567890abcdef1234567890abcdef12345678";
    expect(
      pinnedCommit(
        `click node_api "https://github.com/o/r/blob/${sha}/src/a.ts"`,
      ),
    ).toBe(sha);
    expect(
      pinnedCommit(
        'click node_api "https://github.com/o/r/blob/main/src/a.ts"',
      ),
    ).toBeNull();
  });

  it("keeps the story beside the diagram, in the same bucket and namespace", () => {
    expect(
      storyLocation({
        visibility: "public",
        bucket: "pub",
        artifactKey: "public/v1/o/r.json",
        statusKey: "s",
      }),
    ).toEqual({ bucket: "pub", key: "story/v1/public/o/r.json" });
    expect(
      storyLocation({
        visibility: "private",
        bucket: "priv",
        artifactKey: "private/v1/ns/o/r.json",
        statusKey: "s",
      }),
    ).toEqual({ bucket: "priv", key: "story/v1/private/ns/o/r.json" });
  });
});

import { describe, expect, it } from "vitest";

import { themeDiagramTones } from "./mermaid-config";

const chart = [
  "flowchart TD",
  'node_api["API"]',
  "classDef toneBlue fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#172554",
  "classDef custom fill:#ff0000",
  "classDef toneUnknown fill:#123456",
  "class node_api toneBlue",
].join("\n");

describe("themeDiagramTones", () => {
  it("redraws stored tone classes in the light or dark palette and leaves the rest alone", () => {
    const light = themeDiagramTones(chart, false);
    const dark = themeDiagramTones(chart, true);

    expect(light).toContain(
      "classDef toneBlue fill:#e8eef5,stroke:#3d5a80,stroke-width:1.5px,color:#1f2f45",
    );
    expect(dark).toContain(
      "classDef toneBlue fill:#1d2633,stroke:#7d9cc4,stroke-width:1.5px,color:#dbe6f3",
    );
    for (const out of [light, dark]) {
      expect(out).not.toContain("#dbeafe");
      expect(out).toContain("classDef custom fill:#ff0000");
      expect(out).toContain("classDef toneUnknown fill:#123456");
      expect(out).toContain("class node_api toneBlue");
    }
  });

  it("does not touch a tone name that only appears inside a label", () => {
    const labelled = 'node_x["classDef toneBlue fill:#000"]';
    expect(themeDiagramTones(labelled, true)).toBe(labelled);
  });
});

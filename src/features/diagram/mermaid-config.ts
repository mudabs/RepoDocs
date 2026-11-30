import type { MermaidConfig } from "mermaid";

// How SourceTour renders Mermaid, shared by the site's diagram viewer
// (src/components/mermaid-diagram.tsx) and the diagram view shown inside AI
// chat apps (src/mcp-app/), so a diagram looks the same everywhere.

export function buildMermaidConfig({
  isDark,
  backgroundColor,
}: {
  isDark: boolean;
  backgroundColor?: string;
}) {
  return {
    startOnLoad: false,
    suppressErrorRendering: true,
    securityLevel: "antiscript" as const,
    secure: ["securityLevel", "startOnLoad", "maxTextSize"],
    theme: "base" as const,
    // Pure SVG labels survive strict sanitization without relying on
    // foreignObject HTML, which is both harder to secure and less portable.
    htmlLabels: false,
    layout: "elk",
    // Mermaid 12 defaults to the "neo" look and a 120px wrap, which splits
    // file paths mid-name; keep the classic look and the old 200px wrap.
    look: "classic" as const,
    flowchart: {
      wrappingWidth: 200,
      curve: "linear" as const,
      nodeSpacing: 50,
      rankSpacing: 50,
      padding: 15,
    },
    themeVariables: isDark
      ? {
          background: backgroundColor ?? "#1b1a17",
          primaryColor: "#24231f",
          primaryBorderColor: "#a8a397",
          primaryTextColor: "#ede9e0",
          lineColor: "#8f897c",
          secondaryColor: "#201f1b",
          tertiaryColor: "#2a2924",
          fontFamily: "var(--font-geist-sans), ui-sans-serif, sans-serif",
        }
      : {
          background: backgroundColor ?? "#fffdf8",
          primaryColor: "#fbfaf6",
          primaryBorderColor: "#3a3833",
          primaryTextColor: "#1c1b19",
          lineColor: "#6b665c",
          secondaryColor: "#f4f1e9",
          tertiaryColor: "#fbfaf6",
          fontFamily: "var(--font-geist-sans), ui-sans-serif, sans-serif",
        },
    themeCSS: `
        .clickable > * {
          scale: 1;
          transform-box: fill-box;
          transform-origin: center;
          transition: scale 160ms cubic-bezier(0.23, 1, 0.32, 1);
        }
        .clickable {
          cursor: pointer;
        }
        @media (hover: hover) and (pointer: fine) {
          .clickable:hover > * {
            scale: 1.05;
            filter: brightness(0.85);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .clickable > * {
            transition: none;
          }
          .clickable:hover > * {
            scale: 1;
          }
        }
      `,
  } satisfies MermaidConfig;
}

/** DOMPurify options for a rendered diagram SVG. */
export const MERMAID_SVG_SANITIZE_OPTIONS = {
  USE_PROFILES: { html: true, svg: true, svgFilters: true },
  FORBID_TAGS: ["script"],
};

// Stored diagrams carry the light tone colours they were generated with
// (src/server/generate/graph.ts). At render time each tone is redrawn in the
// site's editorial palette for the current theme: muted fills, ink-coloured
// text, and a darker set for dark mode so boxes are not light-on-dark.
const TONES: Record<string, { light: string[]; dark: string[] }> = {
  toneNeutral: {
    light: ["#fbfaf6", "#3a3833", "#1c1b19"],
    dark: ["#24231f", "#a8a397", "#ede9e0"],
  },
  toneBlue: {
    light: ["#e8eef5", "#3d5a80", "#1f2f45"],
    dark: ["#1d2633", "#7d9cc4", "#dbe6f3"],
  },
  toneAmber: {
    light: ["#f6ecd9", "#a16207", "#4a3208"],
    dark: ["#2e2617", "#d4a24c", "#f3e3c3"],
  },
  toneMint: {
    light: ["#e6efe6", "#4d7c4d", "#233823"],
    dark: ["#1e2a1f", "#85b285", "#dcebdc"],
  },
  toneRose: {
    light: ["#f5e4e1", "#a8423a", "#4d1c18"],
    dark: ["#2f1e1c", "#d98278", "#f5dcd8"],
  },
  toneIndigo: {
    light: ["#ebe7f2", "#5b4f8a", "#2a2342"],
    dark: ["#25213a", "#a597d6", "#e6e1f5"],
  },
  toneTeal: {
    light: ["#e0efec", "#0f766e", "#123e3a"],
    dark: ["#172b29", "#4fb8ac", "#d4efeb"],
  },
};

/** Redraw a stored diagram's tone classes in the palette for the current theme. */
export function themeDiagramTones(chart: string, isDark: boolean): string {
  return chart.replace(
    /^([ \t]*)classDef (tone[A-Za-z]+) [^\n]*$/gm,
    (line, indent: string, name: string) => {
      const tone = TONES[name];
      if (!tone) return line;
      const [fill, stroke, color] = isDark ? tone.dark : tone.light;
      return `${indent}classDef ${name} fill:${fill},stroke:${stroke},stroke-width:1.5px,color:${color}`;
    },
  );
}

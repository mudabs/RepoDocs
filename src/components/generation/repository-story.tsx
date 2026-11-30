"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
} from "lucide-react";

import styles from "./story.module.css";

interface StoryEvidence {
  path: string;
  url: string;
}

interface DiagramStory {
  summary: string;
  ref: string;
  steps: {
    title: string;
    text: string;
    nodeIds: string[];
    evidence: StoryEvidence[];
  }[];
  parts: Record<
    string,
    { text: string; grounded: boolean; evidence: StoryEvidence[] }
  >;
}

type Phase = "idle" | "loading" | "missing" | "generating" | "ready" | "error";

const NODE_ID = /-flowchart-node_([a-z][a-z0-9_]*)-\d+$/;
const FOCUS = "rd-story-focus";
const DIMMED = "rd-story-dimmed";

function nodeElements(svg: SVGSVGElement, nodeId: string): Element[] {
  return [
    ...svg.querySelectorAll(`g.node[id*="-flowchart-node_${nodeId}-"]`),
  ].filter((element) => NODE_ID.exec(element.id)?.[1] === nodeId);
}

function Evidence({ items }: { items: StoryEvidence[] }) {
  if (items.length === 0) return null;
  return (
    <ul className={styles.evidence}>
      {items.map((item) => (
        <li key={item.path}>
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            {item.path}
            <ExternalLink aria-hidden size={12} />
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * The story of a stored diagram: a plain summary, a guided tour that highlights the parts it talks about, and an
 * explanation for any part you click. Made on request and kept with the diagram.
 */
export function RepositoryStory({
  repository,
  getSvg,
  enabled,
}: {
  repository: string;
  getSvg: () => SVGSVGElement | null;
  enabled: boolean;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [story, setStory] = useState<DiagramStory | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const [part, setPart] = useState<{
    id: string;
    label: string;
    href: string | null;
  } | null>(null);
  const [owner, repo] = repository.split("/");
  const partPanel = useRef<HTMLDivElement>(null);

  const request = useCallback(
    async (action: "read" | "generate") => {
      const response = await fetch("/api/story", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username: owner, repo, action }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        status?: string;
        story?: DiagramStory;
        error?: string;
      };
      if (!response.ok)
        throw new Error(data.error ?? "The story is unavailable right now.");
      return data;
    },
    [owner, repo],
  );

  useEffect(() => {
    if (!enabled || phase !== "idle") return;
    setPhase("loading");
    request("read")
      .then((data) => {
        if (data.status === "ready" && data.story) {
          setStory(data.story);
          setPhase("ready");
        } else {
          setPhase("missing");
        }
      })
      .catch(() => setPhase("missing"));
  }, [enabled, phase, request]);

  const generate = async () => {
    setPhase("generating");
    setError(null);
    try {
      const data = await request("generate");
      if (!data.story) throw new Error("The story is unavailable right now.");
      setStory(data.story);
      setPhase("ready");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "The story is unavailable right now.",
      );
      setPhase("error");
    }
  };

  // Highlight the parts the current step talks about; dim the rest.
  useEffect(() => {
    const svg = getSvg();
    if (!svg) return;
    svg
      .querySelectorAll(`.${FOCUS}`)
      .forEach((element) => element.classList.remove(FOCUS));
    svg.classList.remove(DIMMED);
    const ids =
      step !== null && story
        ? story.steps[step]?.nodeIds
        : part
          ? [part.id]
          : [];
    if (!ids?.length) return;
    svg.classList.add(DIMMED);
    for (const id of ids)
      nodeElements(svg, id).forEach((element) => element.classList.add(FOCUS));
    return () => {
      svg
        .querySelectorAll(`.${FOCUS}`)
        .forEach((element) => element.classList.remove(FOCUS));
      svg.classList.remove(DIMMED);
    };
  }, [getSvg, step, part, story]);

  // With a story, clicking a part explains it first; the panel links to the code.
  useEffect(() => {
    if (!story) return;
    const onClick = (event: MouseEvent) => {
      const svg = getSvg();
      const target = event.target instanceof Element ? event.target : null;
      if (!svg || !target || !svg.contains(target)) return;
      const node = target.closest("g.node");
      const id = node ? NODE_ID.exec(node.id)?.[1] : undefined;
      if (!node || !id) return;
      event.preventDefault();
      event.stopPropagation();
      const anchor = node.closest("a");
      const href =
        anchor?.getAttribute("href") ??
        anchor?.getAttribute("xlink:href") ??
        null;
      setStep(null);
      const text = node.textContent?.replace(/\s+/g, " ").trim() ?? "";
      // Box text is the label, then the file in brackets.
      setPart({ id, label: text.replace(/\s*\[[^\]]*\]\s*$/, "") || id, href });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [getSvg, story]);

  // Bring a newly opened part's explanation into view once.
  useEffect(() => {
    if (part)
      partPanel.current?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
  }, [part]);

  if (!enabled || phase === "idle" || phase === "loading") return null;

  if (!story) {
    return (
      <section className={styles.card} aria-label="Story">
        <div className={styles.cardHeader}>
          <BookOpen aria-hidden size={18} />
          <h2>The story behind this diagram</h2>
        </div>
        <p className={styles.muted}>
          A plain-language summary, a guided tour of how the parts work
          together, and an explanation for each part, with links to the code it
          comes from.
        </p>
        {error && <p className={styles.error}>{error}</p>}
        <button
          type="button"
          className={styles.primary}
          onClick={generate}
          disabled={phase === "generating"}
        >
          {phase === "generating" ? "Reading the code…" : "Tell me the story"}
        </button>
      </section>
    );
  }

  const current = step !== null ? story.steps[step] : null;
  const explained = part ? story.parts[part.id] : undefined;
  return (
    <section className={styles.card} aria-label="Story">
      <div className={styles.cardHeader}>
        <BookOpen aria-hidden size={18} />
        <h2>The story</h2>
        <span className={styles.ref} title={story.ref}>
          at {story.ref.length === 40 ? story.ref.slice(0, 7) : story.ref}
        </span>
      </div>
      <p className={styles.summary}>{story.summary}</p>

      {current ? (
        <div className={styles.step} aria-live="polite">
          <p className={styles.stepCount}>
            Step {step! + 1} of {story.steps.length}
          </p>
          <h3>{current.title}</h3>
          <p>{current.text}</p>
          <Evidence items={current.evidence} />
          <div className={styles.controls}>
            <button
              type="button"
              onClick={() => setStep(step! > 0 ? step! - 1 : null)}
            >
              <ChevronLeft aria-hidden size={16} />{" "}
              {step === 0 ? "Summary" : "Back"}
            </button>
            {step! < story.steps.length - 1 ? (
              <button
                type="button"
                className={styles.primary}
                onClick={() => setStep(step! + 1)}
              >
                Next <ChevronRight aria-hidden size={16} />
              </button>
            ) : (
              <button
                type="button"
                className={styles.primary}
                onClick={() => setStep(null)}
              >
                Finish
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.primary}
            onClick={() => {
              setPart(null);
              setStep(0);
            }}
          >
            Start the tour <ChevronRight aria-hidden size={16} />
          </button>
          <span className={styles.muted}>
            Or click any part of the diagram to see what it does.
          </span>
        </div>
      )}

      {part && (
        <div
          className={styles.part}
          role="dialog"
          aria-label={`About ${part.label}`}
          ref={partPanel}
        >
          <div className={styles.partHeader}>
            <h3>{part.label}</h3>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setPart(null)}
            >
              <X aria-hidden size={16} />
            </button>
          </div>
          {explained ? (
            <>
              <p>{explained.text}</p>
              <p className={styles.badge} data-grounded={explained.grounded}>
                {explained.grounded
                  ? "Based on this part's own code"
                  : "Based on the diagram; its own code was not read"}
              </p>
              <Evidence items={explained.evidence} />
            </>
          ) : (
            <p className={styles.muted}>No explanation for this part yet.</p>
          )}
          {part.href && (
            <a
              className={styles.codeLink}
              href={part.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open the code <ExternalLink aria-hidden size={14} />
            </a>
          )}
        </div>
      )}
    </section>
  );
}

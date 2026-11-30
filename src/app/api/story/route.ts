import { z } from "zod";

import { getGithubData } from "~/server/generate/github";
import {
  getGenerationProvider,
  getModel,
} from "~/server/generate/model-config";
import { generateStructuredOutput } from "~/server/generate/openai";
import {
  consumeGenerationInfrastructureRateLimit,
  consumeGenerationRateLimit,
  getGenerationInfrastructureRateLimitMessage,
  getGenerationRateLimitMessage,
} from "~/server/generate/rate-limit";
import { fetchSourceContext } from "~/server/generate/source-context";
import {
  credentialSchema,
  githubRepoSchema,
  githubUsernameSchema,
} from "~/server/generate/types";
import { getClientIp } from "~/server/http/client-ip";
import { resolveRequestCredentials } from "~/server/http/request-credentials";
import {
  jsonErrorResponse,
  NO_STORE_RESPONSE_HEADERS,
  parseSameOriginJsonRequest,
} from "~/server/http/same-origin-json";
import { getStoredDiagramArtifact } from "~/server/storage/artifact-store";
import { getJsonObject, putJsonObject } from "~/server/storage/r2";
import {
  buildStoryUserPrompt,
  pinnedCommit,
  STORY_SYSTEM_PROMPT,
  STORY_VERSION,
  storyLocation,
  storyOutputSchema,
  validateStory,
  type DiagramStory,
} from "~/server/story/story";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 90;

const MAX_STORY_REQUEST_BYTES = 4 * 1024;
const MAX_STORY_SOURCE_FILES = 12;
const storyRequestSchema = z.strictObject({
  username: githubUsernameSchema,
  repo: githubRepoSchema,
  /** "read" returns a stored, current story; "generate" makes one when there is none. */
  action: z.enum(["read", "generate"]),
  github_pat: credentialSchema.optional(),
});

function fileUrl(
  username: string,
  repo: string,
  ref: string,
  path: string,
): string {
  const encode = (value: string) =>
    value.split("/").map(encodeURIComponent).join("/");
  return `https://github.com/${encodeURIComponent(username)}/${encodeURIComponent(repo)}/blob/${encode(ref)}/${encode(path)}`;
}

export async function POST(request: Request): Promise<Response> {
  const parsed = await parseSameOriginJsonRequest(request, {
    schema: storyRequestSchema,
    maxBytes: MAX_STORY_REQUEST_BYTES,
    crossOriginError: "Cross-origin story requests are not allowed.",
  });
  if (!parsed.success) {
    return parsed.response;
  }
  const { username, repo, action } = parsed.data;

  let credentials: Awaited<ReturnType<typeof resolveRequestCredentials>>;
  let stored: Awaited<ReturnType<typeof getStoredDiagramArtifact>>;
  try {
    credentials = await resolveRequestCredentials(request, {
      githubPat: parsed.data.github_pat,
    });
    stored = await getStoredDiagramArtifact({
      username,
      repo,
      githubPat: credentials.githubStorageKey,
    });
  } catch {
    return jsonErrorResponse("The diagram is temporarily unavailable.", 503);
  }
  if (!stored) {
    return jsonErrorResponse(
      "Make the diagram first; the story explains it.",
      404,
    );
  }
  const { artifact, location } = stored;
  const graph = artifact.graph;
  if (!graph) {
    return jsonErrorResponse(
      "This diagram predates stories; regenerate it to get one.",
      409,
    );
  }
  const where = storyLocation(location);

  try {
    const existing = await getJsonObject<DiagramStory>(where.bucket, where.key);
    if (
      existing?.version === STORY_VERSION &&
      existing.diagramGeneratedAt === artifact.generatedAt
    ) {
      return Response.json(
        { status: "ready", story: existing },
        { headers: NO_STORE_RESPONSE_HEADERS },
      );
    }
  } catch {
    // An unreadable story is made again below.
  }
  if (action === "read") {
    return Response.json(
      { status: "missing" },
      { headers: NO_STORE_RESPONSE_HEADERS },
    );
  }

  // The same limits as making a diagram: every caller, and server-funded runs.
  const clientIp = getClientIp(request);
  const infrastructure = await consumeGenerationInfrastructureRateLimit({
    clientIp,
  });
  if (!infrastructure.allowed) {
    return jsonErrorResponse(
      getGenerationInfrastructureRateLimitMessage(
        infrastructure.retryAfterSeconds,
      ),
      429,
    );
  }
  if (!credentials.apiKey?.trim()) {
    const limit = await consumeGenerationRateLimit({ clientIp });
    if (!limit.allowed) {
      return jsonErrorResponse(
        getGenerationRateLimitMessage(limit.retryAfterSeconds),
        429,
      );
    }
  }

  const startedAt = Date.now();
  try {
    const githubData = await getGithubData(
      username,
      repo,
      credentials.githubPat,
      request.signal,
    );
    const pinned = pinnedCommit(artifact.diagram);
    // Cite the same snapshot as the diagram when the repository has not moved since; otherwise the story says
    // which commit it read.
    const ref = pinned && pinned === githubData.ref ? pinned : githubData.ref;
    const blobs = [...githubData.pathTypes.entries()]
      .filter(([, type]) => type === "blob")
      .map(([path]) => path);
    const selected: string[] = [];
    for (const node of graph.nodes) {
      if (!node.path || selected.length >= MAX_STORY_SOURCE_FILES) continue;
      const base = node.path.replace(/\/+$/, "");
      if (githubData.pathTypes.get(base) === "blob") {
        selected.push(base);
      } else {
        const inside = blobs
          .filter((path) => path.startsWith(`${base}/`))
          .sort((a, b) => a.length - b.length);
        if (inside[0]) selected.push(inside[0]);
      }
    }
    const source = await fetchSourceContext({
      username,
      repo,
      githubData,
      selectedPaths: [...new Set(selected)],
      githubPat: credentials.githubPat,
      signal: request.signal,
    });
    const provider = getGenerationProvider({ apiKey: credentials.apiKey });
    const model = getModel(provider);
    const { output } = await generateStructuredOutput({
      provider,
      model,
      systemPrompt: STORY_SYSTEM_PROMPT,
      userPrompt: buildStoryUserPrompt({
        repository: `${username}/${repo}`,
        graph,
        explanation: artifact.explanation,
        sourceText: source.text,
      }),
      schema: storyOutputSchema,
      schemaName: "sourcetour_story",
      apiKey: credentials.apiKey,
      reasoningEffort: "low",
      signal: request.signal,
    });
    const story: DiagramStory = {
      version: STORY_VERSION,
      repository: `${username}/${repo}`,
      diagramGeneratedAt: artifact.generatedAt,
      generatedAt: new Date().toISOString(),
      ref,
      model,
      ...validateStory({
        output,
        graph,
        shownPaths: source.readPaths ?? source.paths,
        fileUrl: (path) => fileUrl(username, repo, ref, path),
      }),
    };
    await putJsonObject(where.bucket, where.key, story);
    console.info(
      JSON.stringify({
        event: "story.generated",
        visibility: location.visibility,
        steps: story.steps.length,
        parts: Object.keys(story.parts).length,
        elapsed_ms: Date.now() - startedAt,
      }),
    );
    return Response.json(
      { status: "ready", story },
      { headers: NO_STORE_RESPONSE_HEADERS },
    );
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "story.failed",
        visibility: location.visibility,
        error: error instanceof Error ? error.message.slice(0, 300) : "unknown",
      }),
    );
    return jsonErrorResponse(
      "The story could not be made right now. Please try again.",
      502,
    );
  }
}

// RepoDocs is a fork of GitDiagram (MIT, Copyright (c) 2024 Ahmed Khaleel); see LICENSE.
export const SITE_NAME = "RepoDocs";
// Where this deployment is served. Set NEXT_PUBLIC_SITE_URL in production (no trailing slash).
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/+$/, "");
// The source repository linked from the header. Set NEXT_PUBLIC_GITHUB_REPO_URL to your fork.
export const GITHUB_REPO_URL =
  process.env.NEXT_PUBLIC_GITHUB_REPO_URL ||
  "https://github.com/mudabs/RepoDocs";
// Where visitors write for support, privacy or advertising. Set NEXT_PUBLIC_CONTACT_EMAIL before going public.
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
export const CONTACT_LINE = CONTACT_EMAIL
  ? `email ${CONTACT_EMAIL}`
  : "contact the site operator";

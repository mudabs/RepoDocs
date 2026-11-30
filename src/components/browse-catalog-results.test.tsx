import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import type { BrowsePageResult } from "~/features/browse/catalog";

import { BrowseCatalogResults } from "./browse-catalog-results";

afterEach(cleanup);

function page(repos: string[]): BrowsePageResult {
  return {
    items: repos.map((repo) => ({
      username: "owner",
      repo,
      lastSuccessfulAt: "2026-09-20T12:00:00.000Z",
      stargazerCount: 10,
    })),
    total: repos.length,
    page: 1,
    pageSize: 20,
    totalPages: 1,
    sort: "stars_desc",
    q: "",
    minStars: 0,
  };
}

function results(result: BrowsePageResult) {
  return (
    <BrowseCatalogResults
      closeHoverPreview={() => {}}
      desktopHoverEnabled={false}
      handlePageChange={() => {}}
      handleRepoHoverMove={() => {}}
      handleRepoHoverStart={() => {}}
      hoverPreview={null}
      hoverPreviewDiagram={null}
      hoverPreviewElementRef={{ current: null }}
      hoverPreviewStatus="idle"
      result={result}
    />
  );
}

it("lists only repositories, with no ad row between them", () => {
  render(results(page(["a", "b", "c"])));
  const rows = screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => row.textContent?.split("owner/")[1]?.slice(0, 1));
  expect(rows).toEqual(["a", "b", "c"]);
});

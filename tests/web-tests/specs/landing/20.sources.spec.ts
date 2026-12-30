import { expect, test } from "@playwright/test";
import { SITE_ORIGIN } from "@suuudokuuu/landing-app/site";

import { isRecord, isString } from "@rnw-community/shared";

import { fetchPageHtml } from "../../src/website/util/fetch-page-html.util.ts";
import { readJsonLdSchema } from "../../src/website/util/read-json-ld-schema.util.ts";

const minimumSourceCount = 2;
const minimumSourcedPageCount = 118;
const editorialPolicyPath = "/editorial-policy";
const policyLinkCountPerPage = 2;

const SitemapLocationPattern = /<loc>([^<]+)<\/loc>/gu;
const SourceListPattern = /<ul><li><bdi lang="en"><a href="http[\s\S]*?<\/ul>/gu;
const SourceLinkPattern = /<a href="([^"]+)"/gu;
const SourcedPagePattern = /\/(?:techniques\/|hardest-sudoku-puzzles)/u;

const readListedUrls = (html: string): string[] => {
  const list = html.match(SourceListPattern)?.at(-1) ?? "";

  return Array.from(list.matchAll(SourceLinkPattern), (match) => match[1] ?? "");
};

const readCitationUrls = (html: string): string[] => {
  const article = readJsonLdSchema(html, "Article");
  const citations =
    isRecord(article) && Array.isArray(article["citation"]) ? article["citation"] : [];

  return citations
    .map((citation: unknown) => (isRecord(citation) ? citation["url"] : null))
    .filter(isString);
};

test("every technique and hardest puzzle page links at least two sources and cites the same ones", async ({
  request,
}) => {
  const sitemap = await fetchPageHtml(request, "/sitemap.xml");
  const paths = Array.from(
    sitemap.matchAll(SitemapLocationPattern),
    (match) => new URL(match[1] ?? SITE_ORIGIN).pathname,
  ).filter((path) => SourcedPagePattern.test(path));

  expect(paths.length).toBeGreaterThanOrEqual(minimumSourcedPageCount);

  const pages = await Promise.all(
    paths.map(async (path) => {
      const html = await fetchPageHtml(request, path);

      return {
        citedUrls: readCitationUrls(html),
        listedUrls: readListedUrls(html),
        path,
        policyLinkCount: html.split(`href="${editorialPolicyPath}"`).length - 1,
      };
    }),
  );

  for (const { citedUrls, listedUrls, path, policyLinkCount } of pages) {
    expect(new Set(listedUrls).size, `sources on ${path}`).toBeGreaterThanOrEqual(
      minimumSourceCount,
    );

    expect(citedUrls, `citations on ${path}`).toEqual(listedUrls);

    expect(policyLinkCount, `policy links in the sources and the footer of ${path}`).toBe(
      policyLinkCountPerPage,
    );
  }
});

test("serves the editorial policy the source lists link to", async ({ request }) => {
  const html = await fetchPageHtml(request, editorialPolicyPath);

  expect(html).toContain("<h1>");
  expect(html).toContain(`<link rel="canonical" href="${SITE_ORIGIN}${editorialPolicyPath}"/>`);
});

import { expect, test } from "@playwright/test";

import { fetchPageHtml } from "../../src/website/util/fetch-page-html.util.ts";
import { readJsonLdSchema } from "../../src/website/util/read-json-ld-schema.util.ts";

import type { APIRequestContext } from "@playwright/test";

const printableHubPath = "/printable";

const printableTierCount = 7;
const bookletLocales = ["ar", "uk"];
const okStatus = 200;
const pdfMagicBytes = "%PDF-";
const pdfMagicByteLength = pdfMagicBytes.length;

const DownloadLinkPattern = /<a [^>]*download=""[^>]*href="([^"]+\.pdf)"/gu;
const TierLinkPattern = /<h3><a href="([^"]*\/printable\/[a-z]+)">/gu;

const readMatches = (html: string, pattern: RegExp): string[] =>
  Array.from(html.matchAll(pattern), (match) => match[1] ?? "");

const expectPdfDocuments = async (request: APIRequestContext, paths: string[]): Promise<void> => {
  const documents = await Promise.all(
    paths.map(async (path) => {
      const response = await request.get(path);
      const body = await response.body();

      return `${path} ${response.status()} ${body.subarray(0, pdfMagicByteLength).toString("latin1")}`;
    }),
  );

  expect(documents).toEqual(paths.map((path) => `${path} ${okStatus} ${pdfMagicBytes}`));
};

const readBookPaths = async (request: APIRequestContext, hubPath: string): Promise<string[]> => {
  const tierPaths = readMatches(await fetchPageHtml(request, hubPath), TierLinkPattern);
  const pages = await Promise.all(
    [hubPath, ...tierPaths].map((path) => fetchPageHtml(request, path)),
  );

  return Array.from(new Set(pages.flatMap((html) => readMatches(html, DownloadLinkPattern))));
};

test("the printable hub lists every booklet and publishes the tier list as structured data", async ({
  request,
}) => {
  const html = await fetchPageHtml(request, printableHubPath);

  expect(readMatches(html, TierLinkPattern)).toHaveLength(printableTierCount);
  expect(html).toContain("Solutions at the back");
  expect(readJsonLdSchema(html, "CollectionPage")).toMatchObject({
    mainEntity: { "@type": "ItemList", numberOfItems: printableTierCount },
  });
});

test("every book link downloads a real PDF document", async ({ request }) => {
  const bookPaths = await readBookPaths(request, printableHubPath);

  expect(bookPaths.length).toBeGreaterThan(printableTierCount);
  await expectPdfDocuments(request, bookPaths);
});

for (const locale of bookletLocales) {
  test(`the ${locale} printable hub serves its own books`, async ({ request }) => {
    const bookPaths = await readBookPaths(request, `/${locale}${printableHubPath}`);
    const localizedPaths = bookPaths.filter((path) => path.startsWith(`/${locale}/`));

    expect(localizedPaths).toHaveLength(printableTierCount + 1);
    await expectPdfDocuments(request, localizedPaths);
  });
}

test("the book picker links the chosen level and layout", async ({ page, request }) => {
  await page.goto(printableHubPath);

  const downloadLink = page.locator(".book-picker").getByRole("link", { name: "Download the PDF" });
  await expect(downloadLink).toHaveAttribute("href", "/printable/sudoku-book.pdf");

  await page.getByRole("combobox", { name: "Level" }).selectOption("Hard");
  await page.getByRole("radio", { name: /^2/u }).check();

  await expect(downloadLink).toHaveAttribute("href", "/printable/hard-2-per-page.pdf");
  await expect(page.getByRole("link", { name: "Open to print" })).toHaveAttribute(
    "href",
    "/printable/hard-2-per-page.pdf",
  );
  await expectPdfDocuments(request, ["/printable/hard-2-per-page.pdf"]);
});

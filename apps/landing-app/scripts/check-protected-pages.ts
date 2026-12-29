import { readFileSync } from "node:fs";
import { join } from "node:path";

import { PROTECTED_PAGES } from "../src/seo/constant/protected-pages.constant.ts";

import type { ProtectedPageInterface } from "../src/seo/interface/protected-page.interface.ts";

const EXPORT_DIRECTORY = join(import.meta.dirname, "..", "out");

const TitlePattern = /<title>([^<]*)<\/title>/u;

const HeadlinePattern = /<h1\b[^>]*>([^<]*)<\/h1>/u;

const readText = (markup: string, pattern: RegExp): string =>
  (pattern.exec(markup)?.[1] ?? "")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&");

const checkPage = ({ headline, metaTitle, path }: ProtectedPageInterface): string[] => {
  const markup = readFileSync(
    join(EXPORT_DIRECTORY, path === "/" ? "index.html" : `${path}.html`),
    "utf8",
  );
  const exportedTitle = readText(markup, TitlePattern);
  const exportedHeadline = readText(markup, HeadlinePattern);

  return [
    ...(exportedTitle === metaTitle
      ? []
      : [`${path} has the title "${exportedTitle}" instead of "${metaTitle}"`]),
    ...(exportedHeadline === headline
      ? []
      : [`${path} has the h1 "${exportedHeadline}" instead of "${headline}"`]),
  ];
};

const problems = PROTECTED_PAGES.flatMap(checkPage);

if (problems.length > 0) {
  throw new Error(
    `${problems.join("\n")}\nThese pages earn clicks from search. If the change is deliberate, update protected-pages.constant.ts in the same pull request.`,
  );
}

process.stdout.write(`${PROTECTED_PAGES.length} protected pages keep their title and h1\n`);

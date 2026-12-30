import Link from "next/link";

import { remotePairPageMetadata } from "../metadata/remote-pair-page.metadata.ts";
import { skyscraperPageMetadata } from "../metadata/skyscraper-page.metadata.ts";
import { turbotFishPageMetadata } from "../metadata/turbot-fish-page.metadata.ts";
import { twoStringKitePageMetadata } from "../metadata/two-string-kite-page.metadata.ts";

export const NamedChainPatterns = () => (
  <>
    <h2>Named chain patterns</h2>
    <p>
      Some well-known patterns are short chains with names of their own. The engine finds each one
      with its X-Chain or XY-Chain detector and reports it under that name; these pages show the
      shape on a real example.
    </p>
    <ul className="technique-index">
      <li>
        <Link href={turbotFishPageMetadata.path}>{turbotFishPageMetadata.title}</Link> — the
        four-cell X-Chain: two strong links on one digit joined by a weak link.
      </li>
      <li>
        <Link href={skyscraperPageMetadata.path}>{skyscraperPageMetadata.title}</Link> — a Turbot
        Fish whose strong links run along two parallel rows or columns.
      </li>
      <li>
        <Link href={twoStringKitePageMetadata.path}>{twoStringKitePageMetadata.title}</Link> — a
        Turbot Fish that joins a row link and a column link inside one box.
      </li>
      <li>
        <Link href={remotePairPageMetadata.path}>{remotePairPageMetadata.title}</Link> — an XY-Chain
        whose cells all hold the same two digits.
      </li>
    </ul>
  </>
);

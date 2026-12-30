import { remotePairPageMetadata } from "../metadata/remote-pair-page.metadata.ts";
import { skyscraperPageMetadata } from "../metadata/skyscraper-page.metadata.ts";
import { turbotFishPageMetadata } from "../metadata/turbot-fish-page.metadata.ts";
import { twoStringKitePageMetadata } from "../metadata/two-string-kite-page.metadata.ts";

import { TECHNIQUE_LADDER } from "../../rating/constant/technique-ladder.constant.ts";
import { TECHNIQUE_PAGES } from "./technique-pages.constant.ts";

export const TECHNIQUE_INDEX_ITEMS = [
  ...TECHNIQUE_LADDER.map((technique) => TECHNIQUE_PAGES[technique]),
  turbotFishPageMetadata,
  skyscraperPageMetadata,
  twoStringKitePageMetadata,
  remotePairPageMetadata,
];

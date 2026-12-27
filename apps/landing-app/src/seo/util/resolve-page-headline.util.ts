import { isNotEmptyString } from "@rnw-community/shared";

import type { PageMetadataInterface } from "../interface/page-metadata.interface.ts";

export const resolvePageHeadline = ({
  headline,
  title,
}: Pick<PageMetadataInterface, "headline" | "title">): string =>
  isNotEmptyString(headline) ? headline : title;

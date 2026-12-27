import { SITE_ORIGIN } from "../../@generic/constant/site-origin.constant.ts";

import { getOgImageSlug } from "./get-og-image-slug.util.ts";

import type { PageMetadataInterface } from "../interface/page-metadata.interface.ts";

export const buildOgImageUrl = ({ path }: Pick<PageMetadataInterface, "path">): string =>
  `${SITE_ORIGIN}/og/${getOgImageSlug(path)}.png`;

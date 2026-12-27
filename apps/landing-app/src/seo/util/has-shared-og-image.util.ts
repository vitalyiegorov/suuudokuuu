import { DAILY_OG_IMAGE_SLUG } from "../constant/daily-og-image-slug.constant.ts";

export const hasSharedOgImage = (path: string): boolean =>
  path.startsWith(`/${DAILY_OG_IMAGE_SLUG}/`);

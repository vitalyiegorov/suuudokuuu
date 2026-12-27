import { SITE_ORIGIN } from "../@generic/constant/site-origin.constant.ts";
import { AI_CRAWLER_USER_AGENTS } from "../seo/constant/ai-crawler-user-agents.constant.ts";

import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const robots = (): MetadataRoute.Robots => ({
  rules: [
    ...AI_CRAWLER_USER_AGENTS.map((userAgent) => ({ userAgent, allow: ["/"] })),
    { userAgent: "*", allow: ["/"] },
  ],
  sitemap: `${SITE_ORIGIN}/sitemap.xml`,
});

export default robots;

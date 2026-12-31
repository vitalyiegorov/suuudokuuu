import { expect, test } from "@playwright/test";
import { SITE_LINKS } from "@suuudokuuu/landing-app/site";

import { fetchPageHtml } from "../../src/website/util/fetch-page-html.util.ts";

const minimumTapHeight = 44;
const badgeName = /^Stand with Ukraine/u;
const donationLinkPattern =
  /<a aria-label="(?:Stand with Ukraine|Donate to Come Back Alive)[^>]*>/gu;

test("exports every donation link with its address", async ({ request }) => {
  const homeLinks = (await fetchPageHtml(request, "/")).match(donationLinkPattern) ?? [];
  const guideLinks =
    (await fetchPageHtml(request, "/how-to-play")).match(donationLinkPattern) ?? [];

  expect(homeLinks).toHaveLength(3);
  expect(guideLinks).toHaveLength(1);

  for (const link of [...homeLinks, ...guideLinks]) {
    expect(link).toContain(`href="${SITE_LINKS.DONATION}"`);
    expect(link).toContain('rel="noopener noreferrer"');
    expect(link).toContain('target="_blank"');
  }

  expect(await fetchPageHtml(request, "/uk")).toContain(`href="${SITE_LINKS.DONATION_UKRAINIAN}"`);
});

test("shows the badge in the first screen of the home page and in the footer elsewhere", async ({
  page,
}) => {
  const footerLink = page.getByRole("contentinfo").getByRole("link", { name: badgeName });

  await page.goto("/");

  const badge = page.locator(".story").getByRole("link", { name: badgeName });

  await expect(badge).toBeInViewport({ ratio: 1 });
  expect((await badge.boundingBox())?.height).toBeGreaterThanOrEqual(minimumTapHeight);
  await expect(footerLink).toBeHidden();

  await page.goto("/how-to-play");
  await expect(footerLink).toBeVisible();
});

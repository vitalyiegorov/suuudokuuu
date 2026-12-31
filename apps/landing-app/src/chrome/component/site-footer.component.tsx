import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import { SITE_LICENSE } from "../../@generic/constant/site-license.constant.ts";
import { SITE_LINKS } from "../../@generic/constant/site-links.constant.ts";
import { SITE_NAME } from "../../@generic/constant/site-name.constant.ts";
import { StoreBadges } from "../../product/component/store-badges.component.tsx";
import { UkraineLink } from "../../product/component/ukraine-link.component.tsx";
import { StoreBadgeCampaignEnum } from "../../product/enum/store-badge-campaign.enum.ts";
import { whySuuudokuuuPageMetadata } from "../../product/metadata/why-suuudokuuu-page.metadata.ts";

import { SiteFooterNav } from "./site-footer-nav.component.tsx";

export const SiteFooter = () => (
  <footer className="site-footer">
    <div className="site-footer__top">
      <div className="site-footer__brand-block">
        <p className="site-footer__brand">{SITE_NAME}</p>
        <p className="site-footer__tagline">
          <Trans>Free Sudoku for iOS, Android and the web, offline in the apps</Trans>
        </p>
        <StoreBadges campaign={StoreBadgeCampaignEnum.FOOTER} />
        <p className="site-footer__tagline">
          <Trans>
            The Suuudokuuu plugin is available in{" "}
            <a href={SITE_LINKS.CHATGPT_PLUGIN} rel="noopener noreferrer" target="_blank">
              ChatGPT
            </a>{" "}
            and in{" "}
            <a href={SITE_LINKS.CLAUDE_PLUGIN} rel="noopener noreferrer" target="_blank">
              Claude
            </a>
          </Trans>
        </p>
        <UkraineLink className="site-footer__ukraine" />
      </div>
      <SiteFooterNav />
    </div>
    <p className="site-footer__note">
      <Trans>
        Free and source-available under the {SITE_LICENSE} license. No ads, no account, no tracking
        in the game — read{" "}
        <Link prefetch={false} href={whySuuudokuuuPageMetadata.path}>
          why
        </Link>{" "}
        or browse the <a href={SITE_LINKS.GITHUB}>full source on GitHub</a>. Apple and the Apple
        logo are trademarks of Apple Inc., registered in the U.S. and other countries. App Store is
        a service mark of Apple Inc. Google Play and the Google Play logo are trademarks of Google
        LLC.
      </Trans>
    </p>
  </footer>
);

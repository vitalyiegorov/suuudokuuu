import { Trans } from '@lingui/react/macro';
import Link from 'next/link';

import { whySuuudokuuuPageMetadata } from '../../../app/(en)/why-suuudokuuu/metadata.ts';
import { SITE_CHATGPT_PLUGIN_URL, SITE_GITHUB_URL, SITE_LICENSE, SITE_NAME } from '../../../seo/constants/site.constant.ts';
import { StoreBadgeCampaignEnum } from '../../enums/store-badge-campaign.enum.ts';
import { SiteFooterNav } from '../site-footer-nav/site-footer-nav.tsx';
import { StoreBadges } from '../store-badges/store-badges.tsx';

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
                    <a href={SITE_CHATGPT_PLUGIN_URL} rel="noopener noreferrer" target="_blank">
                        <Trans>The Suuudokuuu plugin is available in ChatGPT</Trans>
                    </a>
                </p>
            </div>
            <SiteFooterNav />
        </div>
        <p className="site-footer__note">
            <Trans>
                Free and source-available under the {SITE_LICENSE} license. No ads, no account, no tracking in the game — read{' '}
                <Link prefetch={false} href={whySuuudokuuuPageMetadata.path}>
                    why
                </Link>{' '}
                or browse the <a href={SITE_GITHUB_URL}>full source on GitHub</a>. Apple and the Apple logo are trademarks of Apple Inc.,
                registered in the U.S. and other countries. App Store is a service mark of Apple Inc. Google Play and the Google Play logo
                are trademarks of Google LLC.
            </Trans>
        </p>
    </footer>
);

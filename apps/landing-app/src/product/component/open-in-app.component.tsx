import { SITE_NAME } from '../../@generic/constant/site-name.constant.ts';
import { SITE_PLAY_URL } from '../../@generic/constant/site-play-url.constant.ts';
import { StoreBadgeCampaignEnum } from '../enum/store-badge-campaign.enum.ts';

import { StoreBadges } from './store-badges.component.tsx';

export const OpenInApp = () => (
    <>
        <a className="hero__cta" href={SITE_PLAY_URL}>
            Open {SITE_NAME}
        </a>
        <StoreBadges campaign={StoreBadgeCampaignEnum.CONTENT} />
    </>
);

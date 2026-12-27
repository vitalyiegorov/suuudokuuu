import { useLingui } from "@lingui/react/macro";

import { SITE_LINKS } from "../../@generic/constant/site-links.constant.ts";
import { SITE_ORIGIN } from "../../@generic/constant/site-origin.constant.ts";

import type { StoreBadgeCampaignEnum } from "../enum/store-badge-campaign.enum.ts";

const SITE_APP_STORE_PROVIDER_TOKEN = "126397444";

const CAMPAIGN_SOURCE = new URL(SITE_ORIGIN).hostname;

interface Props {
  campaign: StoreBadgeCampaignEnum;
}

export const StoreBadges = ({ campaign }: Props) => {
  const { t } = useLingui();
  const appStoreParameters = new URLSearchParams({
    pt: SITE_APP_STORE_PROVIDER_TOKEN,
    ct: campaign,
    mt: "8",
  });
  const googlePlayReferrer = new URLSearchParams({
    utm_source: CAMPAIGN_SOURCE,
    utm_medium: "badge",
    utm_campaign: campaign,
  });
  const googlePlayParameters = new URLSearchParams({ referrer: googlePlayReferrer.toString() });

  return (
    <div className="store-badges">
      <a href={`${SITE_LINKS.APP_STORE}?${appStoreParameters.toString()}`}>
        <img
          alt={t`Download on the App Store`}
          height={40}
          src="/brand/app-store-badge.svg"
          width={120}
        />
      </a>
      <a href={`${SITE_LINKS.GOOGLE_PLAY}&${googlePlayParameters.toString()}`}>
        <img
          alt={t`Get it on Google Play`}
          height={40}
          src="/brand/google-play-badge.png"
          width={135}
        />
      </a>
    </div>
  );
};

import { Trans, useLingui } from "@lingui/react/macro";

import { DonationLink } from "../../product/component/donation-link.component.tsx";
import { StoryHeadline } from "../../story/component/story-headline.component.tsx";

export const UkraineSection = () => {
  const { t } = useLingui();

  return (
    <section className="home__card home__support">
      <span aria-hidden="true" className="ukraine-flag" />
      <StoryHeadline text={t`russia must lose. Ukraine must win.`} />
      <p>
        <Trans>
          Ukraine is defending its people and its freedom. Every dollar helps its defenders.
        </Trans>
      </p>
      <DonationLink
        className="technique-embed__action"
        label={t`Donate to Come Back Alive, opens in a new tab`}
      >
        <Trans>Donate to Come Back Alive</Trans>
      </DonationLink>
    </section>
  );
};

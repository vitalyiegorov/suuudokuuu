import { Trans, useLingui } from "@lingui/react/macro";

import { DonationLink } from "./donation-link.component.tsx";

interface Props {
  readonly className: string;
}

export const UkraineLink = ({ className }: Props) => {
  const { t } = useLingui();

  return (
    <DonationLink
      className={className}
      label={t`Stand with Ukraine: donate to Come Back Alive, opens in a new tab`}
    >
      <span aria-hidden="true" className="ukraine-flag" />
      <Trans>Stand with Ukraine</Trans>
    </DonationLink>
  );
};

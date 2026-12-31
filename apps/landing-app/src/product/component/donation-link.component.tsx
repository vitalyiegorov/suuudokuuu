import { SITE_LINKS } from "../../@generic/constant/site-links.constant.ts";
import { getActiveLocale } from "../../i18n/util/get-active-locale.util.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly className: string;
  readonly label: string;
}

export const DonationLink = ({ children, className, label }: Props) => {
  const href = getActiveLocale() === "uk" ? SITE_LINKS.DONATION_UKRAINIAN : SITE_LINKS.DONATION;

  return (
    <a
      aria-label={label}
      className={`donation-link ${className}`}
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M7 17 17 7M8 7h9v9" />
      </svg>
    </a>
  );
};

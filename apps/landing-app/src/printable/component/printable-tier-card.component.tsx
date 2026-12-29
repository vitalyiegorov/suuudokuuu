import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly href: string;
  readonly label: string;
  readonly playHref: string;
}

export const PrintableTierCard = ({ children, href, label, playHref }: Props) => (
  <article className="printable-tier">
    <h3>
      <Link href={href}>{label}</Link>
    </h3>
    <p>{children}</p>
    <Link href={playHref}>
      <Trans>Play online</Trans>
    </Link>
  </article>
);

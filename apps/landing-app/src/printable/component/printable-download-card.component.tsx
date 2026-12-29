import { Trans } from "@lingui/react/macro";

import { resolvePrintablePath } from "../util/resolve-printable-path.util.ts";

import type { ReactNode } from "react";

interface Props {
  readonly title: string;
  readonly fileName: string;
  readonly children: ReactNode;
}

export const PrintableDownloadCard = ({ children, fileName, title }: Props) => (
  <div className="printable-download">
    <a className="printable-download__cta hero__cta" download href={resolvePrintablePath(fileName)}>
      <Trans>Download {title} (PDF)</Trans>
    </a>
    <ul className="printable-download__facts">
      {children}
      <li>
        <Trans>A4 or US Letter</Trans>
      </li>
    </ul>
  </div>
);

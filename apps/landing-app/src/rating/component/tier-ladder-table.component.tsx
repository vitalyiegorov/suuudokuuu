import { Trans } from "@lingui/react/macro";

import { TIER_TECHNIQUE_REPORTS } from "../constant/tier-technique-reports.constant.ts";

import { TierLadderRow } from "./tier-ladder-row.component.tsx";

import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export const TierLadderTable = ({ children }: Props) => (
  <div className="data-table__scroll">
    <table className="data-table">
      <caption className="data-table__caption">{children}</caption>
      <thead>
        <tr>
          <th scope="col">
            <Trans>Tier</Trans>
          </th>
          <th scope="col">
            <Trans>Clues</Trans>
          </th>
          <th scope="col">
            <Trans>Guaranteed band</Trans>
          </th>
          <th scope="col">
            <Trans>SE range</Trans>
          </th>
          <th scope="col">
            <Trans>Singles only</Trans>
          </th>
          <th scope="col">
            <Trans>Typical hardest step</Trans>
          </th>
          <th scope="col">
            <Trans>Hardest step reached</Trans>
          </th>
          <th scope="col">
            <Trans>Past our detectors</Trans>
          </th>
        </tr>
      </thead>
      <tbody>
        {TIER_TECHNIQUE_REPORTS.map((report) => (
          <TierLadderRow key={report.difficulty} report={report} />
        ))}
      </tbody>
    </table>
  </div>
);

import { Trans } from "@lingui/react/macro";

import { isDefined } from "@rnw-community/shared";

import { TechniqueLink } from "../../technique/component/technique-link.component.tsx";

import type { TierTechniqueReportInterface } from "../interface/tier-technique-report.interface.ts";

interface Props {
  report: TierTechniqueReportInterface;
}

export const TierBandRequirement = ({
  report: { bandLadderMaxTechnique, simplerLadderMaxTechnique },
}: Props) => {
  if (isDefined(simplerLadderMaxTechnique)) {
    return isDefined(bandLadderMaxTechnique) ? (
      <Trans>
        past <TechniqueLink technique={simplerLadderMaxTechnique} />, up to{" "}
        <TechniqueLink technique={bandLadderMaxTechnique} />
      </Trans>
    ) : (
      <Trans>
        past <TechniqueLink technique={simplerLadderMaxTechnique} />, open ended
      </Trans>
    );
  }

  return isDefined(bandLadderMaxTechnique) ? (
    <Trans>
      up to <TechniqueLink technique={bandLadderMaxTechnique} />
    </Trans>
  ) : (
    <Trans>open ended</Trans>
  );
};

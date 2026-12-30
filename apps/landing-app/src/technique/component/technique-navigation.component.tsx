import { useLingui } from "@lingui/react/macro";

import { isDefined } from "@rnw-community/shared";

import { PageChain } from "../../seo/component/page-chain.component.tsx";
import { TECHNIQUE_LADDER } from "../../rating/constant/technique-ladder.constant.ts";
import { TECHNIQUE_PAGES } from "../constant/technique-pages.constant.ts";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

interface Props {
  readonly technique: SolutionTechniqueEnum;
}

export const TechniqueNavigation = ({ technique }: Props) => {
  const { t } = useLingui();
  const techniqueIndex = TECHNIQUE_LADDER.indexOf(technique);
  const previousTechnique = TECHNIQUE_LADDER[techniqueIndex - 1];
  const nextTechnique = TECHNIQUE_LADDER[techniqueIndex + 1];

  return (
    <PageChain
      ariaLabel={t`Technique difficulty chain`}
      nextLabel={t`Continue to`}
      previousLabel={t`Previous technique`}
      {...(isDefined(previousTechnique) && { previous: TECHNIQUE_PAGES[previousTechnique] })}
      {...(isDefined(nextTechnique) && { next: TECHNIQUE_PAGES[nextTechnique] })}
    />
  );
};

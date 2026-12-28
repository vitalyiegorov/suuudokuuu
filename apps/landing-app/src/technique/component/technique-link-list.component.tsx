import { Trans } from "@lingui/react/macro";

import { TechniqueLink } from "./technique-link.component.tsx";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import type { ReactNode } from "react";

interface Props {
  techniques: SolutionTechniqueEnum[];
}

export const TechniqueLinkList = ({ techniques }: Props) => {
  const lastIndex = techniques.length - 1;

  return techniques.reduce<ReactNode>((list, technique, index) => {
    const link = <TechniqueLink key={technique} technique={technique} />;

    if (index === 0) {
      return link;
    }

    return index === lastIndex ? (
      <Trans>
        {list} and {link}
      </Trans>
    ) : (
      <Trans>
        {list}, {link}
      </Trans>
    );
  }, null);
};

import { TechniqueLink } from "../../technique/component/technique-link.component.tsx";
import { TECHNIQUE_PAGES } from "../../technique/constant/technique-pages.constant.ts";

import { GlossaryEntry } from "./glossary-entry.component.tsx";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import type { ReactNode } from "react";

interface Props {
  technique: SolutionTechniqueEnum;
  children: ReactNode;
}

export const TechniqueGlossaryEntry = ({ children, technique }: Props) => (
  <GlossaryEntry
    id={TECHNIQUE_PAGES[technique].path.split("/").at(-1)}
    term={<TechniqueLink technique={technique} />}
  >
    {children}
  </GlossaryEntry>
);

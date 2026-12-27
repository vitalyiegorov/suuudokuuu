import { TECHNIQUE_NAMES } from "@suuudokuuu/techniques";
import Link from "next/link";

import { TECHNIQUE_PAGE_PATHS } from "../constant/technique-page-paths.constant.ts";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

interface Props {
  technique: SolutionTechniqueEnum;
}

export const TechniqueLink = ({ technique }: Props) => (
  <Link href={TECHNIQUE_PAGE_PATHS[technique]}>{TECHNIQUE_NAMES[technique]}</Link>
);

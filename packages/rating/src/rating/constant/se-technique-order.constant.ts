import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { seTechniqueRatings } from "./se-technique-ratings.constant.ts";

const ratedTechniques = Object.values(SolutionTechniqueEnum).filter(
  (technique): technique is SolutionTechniqueEnum =>
    typeof technique === "number" && technique !== SolutionTechniqueEnum.Guess,
);

ratedTechniques.sort(
  (left, right) => seTechniqueRatings[left] - seTechniqueRatings[right] || left - right,
);

export const seTechniqueOrder: readonly SolutionTechniqueEnum[] = ratedTechniques;

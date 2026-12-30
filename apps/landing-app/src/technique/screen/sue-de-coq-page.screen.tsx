import { seTechniqueRatings } from "@suuudokuuu/rating";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { HowTo } from "../../seo/component/how-to.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { TechniqueLink } from "../component/technique-link.component.tsx";
import { TechniqueNavigation } from "../component/technique-navigation.component.tsx";
import { TechniquePageHeader } from "../component/technique-page-header.component.tsx";
import { TechniqueWorkedExample } from "../component/technique-worked-example.component.tsx";
import { sueDeCoqPageMetadata } from "../metadata/sue-de-coq-page.metadata.ts";

const EXAMPLE_BOARD =
  ".2....14.1.7.45.96.498.1..77645139828954726..213698574....547..4.1....6.9.21..4..";

const STEP_TEXTS = [
  "r7c4 and r8c4 hold 2, 3, 7 and 9. r2c4 holds only 2 and 3, and r8c6 only 7 and 9.",
  "2 and 3 are only in column 4, 7 and 9 only in box 8, so no digit can repeat. Four cells need all four digits. Erase 3 from r1c4 and 7 from r9c6.",
];

const SOURCES = [
  {
    work: "Two-Sector Disjoint Subsets, the first post by Sue De Coq (2005)",
    publisher: "Sudoku Players’ Forum",
    url: "http://forum.enjoysudoku.com/two-sector-disjoint-subsets-t2033.html",
  },
  {
    work: "Miscellaneous: Sue de Coq",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_misc.php#sdc",
  },
  {
    work: "Sue-De-Coq",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Sue_De_Coq",
  },
];

const HOW_TO_STEPS = [
  {
    name: "Look where a box and a line cross",
    text: "Take two or three unsolved cells that a box shares with a row or column. Together they must hold exactly two digits more than there are cells: four digits in two cells, or five in three.",
  },
  {
    name: "Find a helper cell in the line",
    text: "Look along the row or column, outside the box, for a cell whose two candidates both come from those digits.",
  },
  {
    name: "Find a helper cell in the box",
    text: "Look in the rest of the box for a cell with two of the other digits. The two helper cells must not share a digit.",
  },
  {
    name: "Clear the line and the box separately",
    text: "Erase the digits of the line helper from the rest of the line, and the digits of the box helper from the rest of the box.",
  },
];

const FAQ_ENTRIES = [
  {
    question: "Who is Sue de Coq?",
    answer:
      "The forum name of the player who described the pattern on the Sudoku Players’ Forum in October 2005. The post called it Two-Sector Disjoint Subsets. The players used the author’s name instead, and it stayed.",
  },
  {
    question: "Can the crossing hold three cells?",
    answer:
      "Yes. Three cells then hold five digits between them. Each helper takes one digit of its own pair, and the crossing takes the other three. The fifth digit, which no helper has, must be in the crossing, so it can be erased from the rest of the line and from the rest of the box.",
  },
  {
    question: "Do the helpers have to be single cells?",
    answer:
      "No. Several cells can do the job together, as long as they add enough cells for the digits they bring. Two helper cells with two candidates each are the smallest case and the easiest to see.",
  },
  {
    question: "Is a Sue de Coq the same as a naked quad?",
    answer:
      "It is close: four cells share four digits. In a naked quad all four cells are in one unit. In a Sue de Coq they are split between a line and a box, so each digit is cleared only in the unit where it is locked.",
  },
];

export const SueDeCoqPage = () => (
  <main>
    <PageHero>
      <TechniquePageHeader metadata={sueDeCoqPageMetadata} sources={SOURCES} />
      <p className="page-hero__lead">
        Two cells where a box crosses a line hold four digits. A helper cell in the line holds only
        two of them, a helper in the box only the other two. Erase the first two from the rest of
        the line, the other two from the rest of the box.
      </p>
      <TechniqueWorkedExample
        board={EXAMPLE_BOARD}
        technique={SolutionTechniqueEnum.SueDeCoq}
        stepTexts={STEP_TEXTS}
      >
        r7c4 and r8c4 hold 2, 3, 7 and 9. r2c4 holds only 2 and 3, and r8c6 only 7 and 9. Among
        these four cells, 2 and 3 are only in column 4, and 7 and 9 only in box 8, so no digit can
        repeat. Four cells need all four digits. r1c4 loses 3 and r9c6 loses 7.
      </TechniqueWorkedExample>
    </PageHero>
    <p>
      A Sue de Coq is a set of digits locked across a box and a line. The cells they share hold too
      many digits, but one helper in the line and one in the box each take their part, and together
      all the cells have exactly as many digits as places.
    </p>
    <h2>Worked example</h2>
    <p>
      This position comes from a Hard puzzle. Box 8 and column 4 share two unsolved cells: r7c4 with
      2, 3 and 9, and r8c4 with 2, 3, 7 and 9. Two cells, four digits, so two digits will not fit.
      Two helpers tell you which.
    </p>
    <ul>
      <li>
        r2c4 is in the same column and holds 2 and 3. If r7c4 and r8c4 took both, r2c4 would have
        nothing left. So the two cells take at most one of 2 and 3.
      </li>
      <li>
        r8c6 is in the same box and holds 7 and 9. For the same reason the two cells take at most
        one of 7 and 9.
      </li>
    </ul>
    <p>
      Two cells need two digits, so they hold exactly one of 2 and 3 and exactly one of 7 and 9. In
      column 4, r2c4 takes the other one of 2 and 3, so both digits are used up there and r1c4 loses
      its 3. In box 8, r8c6 takes the other one of 7 and 9, so r9c6 loses its 7. Only 6 is left in
      r9c6: a <TechniqueLink technique={SolutionTechniqueEnum.NakedSingle} />.
    </p>
    <p>
      Notice what stays. r8c5 keeps 2 and 3, although it is in box 8. Those two digits are locked in
      the column, not in the box.
    </p>
    <h2>When a Sue de Coq applies</h2>
    <p>
      Count cells and digits. In the crossing you need exactly two more digits than cells: four
      digits in two cells, or five in three. Each helper with two candidates adds one cell and no
      new digit, so two helpers close the gap. The helpers must not share a digit. If both held 2,
      the 2 in the line and the 2 in the box could be different cells and the count would no longer
      work.
    </p>
    <p>
      One pattern often clears several cells, because it works in two units at once. That makes it
      worth a look when a puzzle has many cells with two candidates near a crowded box.
    </p>
    <h2>How to spot a Sue de Coq</h2>
    <HowTo name="How to spot a Sue de Coq in Sudoku" steps={HOW_TO_STEPS} />
    <h2>Common mistakes</h2>
    <ul>
      <li>
        Clearing all four digits in both units. The digits of the line helper go from the line, and
        the digits of the box helper from the box.
      </li>
      <li>
        Accepting helpers that share a digit. Then the digits are not split cleanly and nothing is
        locked.
      </li>
      <li>
        Taking the line helper from inside the box. It must be outside the box, and the box helper
        must be outside the line.
      </li>
      <li>
        Starting with three digits in two cells. That is an almost locked set, one step short of
        what you need here. Look for an <TechniqueLink technique={SolutionTechniqueEnum.ALSXZ} />{" "}
        instead.
      </li>
    </ul>
    <h2>Where it fits in the solving order</h2>
    <p>
      The Suuudokuuu difficulty rating gives a Sue de Coq{" "}
      {seTechniqueRatings[SolutionTechniqueEnum.SueDeCoq]}, above every subset and fish. The
      step-by-step solver follows the rating, so it tries a Sue de Coq after those and before its
      chains. The idea grows out of simpler steps: a{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.NakedPair} /> locks two digits in one unit,
      and a <TechniqueLink technique={SolutionTechniqueEnum.BoxLineReduction} /> uses the same
      crossing of a box and a line.
    </p>
    <FaqPage heading="Sue de Coq FAQ" entries={FAQ_ENTRIES} />
    <Sources entries={SOURCES} />
    <TechniqueNavigation technique={SolutionTechniqueEnum.SueDeCoq} />
  </main>
);

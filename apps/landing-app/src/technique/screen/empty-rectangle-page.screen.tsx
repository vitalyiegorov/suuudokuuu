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
import { emptyRectanglePageMetadata } from "../metadata/empty-rectangle-page.metadata.ts";

const EXAMPLE_BOARD =
  "...76.24.62..14.877.428...6372158469461397528...4261732.78..6...3.6728.48.6..17.2";

const STEP_TEXTS = [
  "In box 1, the digit 1 fits only row 1 and column 2. In column 9 it fits only r1c9 and r7c9.",
  "If r7c9 is 1, row 7 has its 1. If r1c9 is 1, box 1 must put its 1 in r3c2. Either way, erase 1 from r7c2.",
];

const SOURCES = [
  {
    work: "Single Digit Patterns: Empty Rectangle",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_sdp.php#er",
  },
  {
    work: "Empty Rectangles",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Empty_Rectangles",
  },
  {
    work: "Empty Rectangle",
    publisher: "Sudopedia",
    url: "http://sudopedia.enjoysudoku.com/Empty_Rectangle.html",
  },
];

const HOW_TO_STEPS = [
  {
    name: "Pick a digit and look for a cross in a box",
    text: "Find a box where every candidate for the digit lies in one row or one column of that box, with at least one candidate on each, not counting the cell where they cross. The four cells outside the cross form the empty rectangle.",
  },
  {
    name: "Mark where the row and the column cross",
    text: "The crossing cell may hold the digit or not. What counts are the two lines that leave the box.",
  },
  {
    name: "Find a line with two places for the digit",
    text: "Outside the box, look for a row or column with exactly two candidates for the digit, one of them on a line of the cross.",
  },
  {
    name: "Erase the digit where the far end meets the other line",
    text: "Go from the far candidate to the second line of the cross. The cell where they meet cannot hold the digit. It must lie outside the box you started with.",
  },
];

const FAQ_ENTRIES = [
  {
    question: "Why is it called an Empty Rectangle?",
    answer:
      "The name describes what is missing. When a digit fits only one row and one column of a box, the other four cells of the box form a rectangle that is empty of that digit. SudokuWiki replaced the technique in 2023 with a simpler pattern, Rectangle Elimination. HoDoKu and many players keep the old name.",
  },
  {
    question: "Does the crossing cell have to hold the digit?",
    answer:
      "No. The cell where the row and the column of the box meet may hold the digit as a candidate, hold only other candidates, or be solved already. The proof only needs every place for the digit in the box to be on one of the two lines.",
  },
  {
    question: "Does an Empty Rectangle with only two candidates in the box count?",
    answer:
      "Players disagree about the name, not about the result. With two candidates the pattern is also a Turbot Fish, a chain of four cells, so the digit can be erased either way.",
  },
  {
    question: "How is an Empty Rectangle different from a 2-String Kite?",
    answer:
      "A 2-String Kite needs a row and a column with exactly two places for the digit each. An Empty Rectangle needs only one such line. The box takes the place of the second one, and it may hold up to five candidates.",
  },
];

export const EmptyRectanglePage = () => (
  <main>
    <PageHero>
      <TechniquePageHeader metadata={emptyRectanglePageMetadata} sources={SOURCES} />
      <p className="page-hero__lead">
        In one box, a digit fits only on a cross of one row and one column. A line outside the box
        has just two places for it, one of them in line with the cross. Outside the box, erase the
        digit where the other place meets the second line of the cross.
      </p>
      <TechniqueWorkedExample
        board={EXAMPLE_BOARD}
        technique={SolutionTechniqueEnum.EmptyRectangle}
        stepTexts={STEP_TEXTS}
      >
        In box 1, the digit 1 fits only row 1 and column 2. Column 9 has two places for 1. If r7c9
        is 1, it clears row 7. If r1c9 is 1, box 1 needs its 1 in r3c2, which clears column 2.
        Either way r7c2 cannot be 1.
      </TechniqueWorkedExample>
    </PageHero>
    <p>
      An Empty Rectangle is a pattern on one digit: a box whose candidates for the digit form a
      cross, tied to a row or column where the digit has exactly two places. Whichever of the two
      places is right, one cell outside the box loses the digit.
    </p>
    <h2>Worked example</h2>
    <p>
      This position comes from a Hard puzzle. Look for 1 in box 1. It fits r1c1, r1c2 and r3c2 and
      nowhere else in the box, so every place is in row 1 or in column 2. The cells r2c1, r2c3, r3c1
      and r3c3 are the empty rectangle. Now look at column 9: there 1 fits only r1c9 and r7c9. Try
      both.
    </p>
    <ul>
      <li>If r7c9 is 1, row 7 has its 1, so r7c2 is not 1.</li>
      <li>
        If r7c9 is not 1, then r1c9 is. Row 1 has its 1, so r1c1 and r1c2 are out and box 1 must put
        its 1 in r3c2. Column 2 has its 1, so again r7c2 is not 1.
      </li>
    </ul>
    <p>
      Both cases erase 1 from r7c2. That leaves r8c1 as the only place for 1 in box 7: a{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.HiddenSingle} /> you could not place before.
    </p>
    <h2>When an Empty Rectangle applies</h2>
    <p>
      You need two parts on the same digit. The first is a box where all its candidates sit on one
      row and one column, with at least one on each line away from the crossing cell. If they all
      sat on one line, you would have a{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.PointingPair} /> or a{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.PointingTriple} />, which erases more.
    </p>
    <p>
      The second part is a strong link: a row or column with exactly two places for the digit. Its
      near end must stand on one line of the cross, outside the box. Its far end must sit in a row
      or column that does not cross the box. In the example the near end r1c9 is on row 1. The far
      end r7c9 is below box 1 and points along row 7 to column 2. The box itself may hold up to five
      candidates, so it can look too full to be useful. It is the shape that matters, not the count.
    </p>
    <h2>How to spot an Empty Rectangle</h2>
    <HowTo name="How to spot an Empty Rectangle in Sudoku" steps={HOW_TO_STEPS} />
    <h2>Common mistakes</h2>
    <ul>
      <li>
        Overlooking one candidate inside the rectangle. If the digit fits even one of the four cells
        away from the cross, the box can place it there and the proof fails.
      </li>
      <li>
        Using a line with three places for the digit. If one end is wrong, the other must be right,
        and that holds only for two.
      </li>
      <li>
        Erasing the digit along the whole line. The pattern clears one cell, where the far end meets
        the second line of the cross, and only if that cell is outside the box.
      </li>
      <li>
        Reading the empty cells as solved cells. “Empty” means empty of this digit. The four cells
        may be filled, or hold other candidates.
      </li>
    </ul>
    <h2>Where it fits in the solving order</h2>
    <p>
      The Suuudokuuu difficulty rating gives an Empty Rectangle{" "}
      {seTechniqueRatings[SolutionTechniqueEnum.EmptyRectangle]}, the same as a{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.UniqueRectangle} /> and a little below{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.SimpleColoring} />. The step-by-step solver
      follows the rating, so it tries this pattern before its chains. Do the same by hand: a cross
      in a box is easier to see than a chain. If the box holds only two candidates for the digit,
      the pattern is also an <TechniqueLink technique={SolutionTechniqueEnum.XChain} /> of four
      cells.
    </p>
    <FaqPage heading="Empty Rectangle FAQ" entries={FAQ_ENTRIES} />
    <Sources entries={SOURCES} />
    <TechniqueNavigation technique={SolutionTechniqueEnum.EmptyRectangle} />
  </main>
);

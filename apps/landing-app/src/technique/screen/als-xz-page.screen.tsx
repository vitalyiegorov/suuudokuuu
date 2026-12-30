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
import { alsXzPageMetadata } from "../metadata/als-xz-page.metadata.ts";

const EXAMPLE_BOARD =
  ".916748.3.34.1.76987639.1.4189.63.4.35742198646298.31.615239478723.4..9.948.5..3.";

const STEP_TEXTS = [
  "One set is r4c4 and r4c7 with 2, 5 and 7. The other is r9c6 and r9c7 with 2, 6 and 7. Both 2s are in column 7, so only one set can keep its 2.",
  "At least one set goes without 2 and must hold 7, in r4c4 or r9c6. r6c6 and r9c4 see both cells, so erase 7 from them.",
];

const SOURCES = [
  {
    work: "Almost Locked Sets: ALS-XZ",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_als.php#alsxz",
  },
  {
    work: "Almost Locked Sets",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Almost_Locked_Sets",
  },
  {
    work: "ALS-XZ",
    publisher: "Sudopedia",
    url: "http://sudopedia.enjoysudoku.com/ALS-XZ.html",
  },
];

const HOW_TO_STEPS = [
  {
    name: "Collect small almost locked sets",
    text: "Start with cells that have two candidates. Each is an almost locked set of one cell. Then look for two cells in one row, column or box with three digits between them, and three cells with four.",
  },
  {
    name: "Find two sets that share two digits",
    text: "The sets may be anywhere on the board. Keep to sets that do not share a cell. Call the shared digits X and Z.",
  },
  {
    name: "Check that X fits only one of the sets",
    text: "Every X in the first set must see every X in the second. Then the two sets can never both hold X.",
  },
  {
    name: "Erase Z where it sees both sets",
    text: "Remove Z from every cell outside the sets that sees all the Z candidates in both of them.",
  },
];

const FAQ_ENTRIES = [
  {
    question: "What is an almost locked set?",
    answer:
      "A group of cells in one row, column or box that holds exactly one digit more than it has cells. One cell with two candidates counts, and so do two cells with three digits. Take one digit away and the set is locked: every digit left has a place in it.",
  },
  {
    question: "What do X and Z stand for?",
    answer:
      "X is the restricted common digit: only one of the two sets can hold it. Z is another digit that both sets have. X links the sets, and Z is the digit you erase. Other sites call X the restricted common candidate, or RCC.",
  },
  {
    question: "Is an XY-Wing an ALS-XZ?",
    answer:
      "Yes. Take one pincer as the first set, and the pivot with the other pincer as the second. The digit the first pincer shares with the pivot is X, and the digit the two pincers share is Z.",
  },
  {
    question: "What if both shared digits are restricted?",
    answer:
      "Then the pair is called doubly linked and allows more eliminations, because each digit can play the part of X. The detector behind this site uses the basic rule with one X at a time.",
  },
];

export const AlsXzPage = () => (
  <main>
    <PageHero>
      <TechniquePageHeader metadata={alsXzPageMetadata} sources={SOURCES} />
      <p className="page-hero__lead">
        Take two groups of cells, each with one more candidate digit than cells. Both contain X and
        Z, but they cannot both use X. Erase Z from any outside cell that sees every possible Z in
        both groups.
      </p>
      <TechniqueWorkedExample
        board={EXAMPLE_BOARD}
        technique={SolutionTechniqueEnum.ALSXZ}
        stepTexts={STEP_TEXTS}
      >
        r4c4 and r4c7 hold 2, 5 and 7. r9c6 and r9c7 hold 2, 6 and 7. Only one pair can keep its 2,
        because both 2s are in column 7. At least one pair goes without 2 and must hold 7, in r4c4
        or r9c6. r6c6 and r9c4 see both cells, so neither can be 7.
      </TechniqueWorkedExample>
    </PageHero>
    <p>
      ALS-XZ joins two almost locked sets, groups of cells in one row, column or box that hold one
      digit more than they have cells. If a digit X fits only one of the two sets, the other set is
      locked, and a second shared digit Z can be erased from every cell that sees all its places in
      both sets.
    </p>
    <h2>Worked example</h2>
    <p>
      This position comes from a Nightmare puzzle, and ALS-XZ is the hardest step our rating finds
      in it. The first set is in row 4: r4c4 holds 5 and 7, and r4c7 holds 2 and 5. That is two
      cells with three digits. The second set is in row 9: r9c6 holds 6 and 7, and r9c7 holds 2 and
      6. Again two cells, three digits.
    </p>
    <p>
      Both sets have 2 and 7. The 2s are in r4c7 and r9c7, both in column 7, so only one set can
      keep its 2. That makes 2 the X. See what happens to the set that loses it:
    </p>
    <ul>
      <li>If the row 4 pair has no 2, r4c7 is 5 and r4c4 is 7.</li>
      <li>If the row 9 pair has no 2, r9c7 is 6 and r9c6 is 7.</li>
    </ul>
    <p>
      So r4c4 or r9c6 is 7. r9c4 sees both: it shares column 4 with the first and row 9 with the
      second. r6c6 shares box 5 with r4c4 and column 6 with r9c6. Neither can be 7. That solves both
      cells at once: r9c4 is left with 1, and r6c6 with 5.
    </p>
    <h2>Why ALS-XZ works</h2>
    <p>
      Two cells with two digits are a <TechniqueLink technique={SolutionTechniqueEnum.NakedPair} />:
      both digits must be used. Two cells with three digits are one step short of that. Nothing is
      decided, but as soon as one digit drops out, the other two are certain. The same holds for
      three cells with four digits, and so on.
    </p>
    <p>
      The restricted digit X makes sure that this happens. The two sets cannot both hold X, so at
      least one of them goes without it and is locked. We don’t know which one. We don’t need to:
      both contain Z, so whichever set locks must hold Z. A cell that sees every Z in both sets
      would clash with it either way.
    </p>
    <h2>How to spot an ALS-XZ</h2>
    <HowTo name="How to spot an ALS-XZ in Sudoku" steps={HOW_TO_STEPS} />
    <h2>Common mistakes</h2>
    <ul>
      <li>
        Checking X in only some cells. If one X in the first set does not see one X in the second,
        both sets could hold X and nothing is proven.
      </li>
      <li>
        Erasing Z from a cell that sees only part of it. When Z has two places in a set, the cell
        must see both.
      </li>
      <li>Erasing X. In the basic rule X only links the sets. The digit you erase is Z.</li>
      <li>
        Building a set from cells in different units. All cells of one set must share a row, a
        column or a box, or a digit could appear in it twice.
      </li>
    </ul>
    <h2>Where it fits in the solving order</h2>
    <p>
      The Suuudokuuu difficulty rating gives ALS-XZ{" "}
      {seTechniqueRatings[SolutionTechniqueEnum.ALSXZ]}, above every subset, fish and wing on this
      site and just below the <TechniqueLink technique={SolutionTechniqueEnum.XChain} />. The
      step-by-step solver follows the rating, so it tries ALS-XZ right before its chains. Look for
      the small cases first: <TechniqueLink technique={SolutionTechniqueEnum.XYWing} /> and{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.XYZWing} /> are ALS-XZ patterns with three
      cells. <TechniqueLink technique={SolutionTechniqueEnum.SueDeCoq} /> uses the same kind of sets
      where a box and a line cross.
    </p>
    <FaqPage heading="ALS-XZ FAQ" entries={FAQ_ENTRIES} />
    <Sources entries={SOURCES} />
    <TechniqueNavigation technique={SolutionTechniqueEnum.ALSXZ} />
  </main>
);

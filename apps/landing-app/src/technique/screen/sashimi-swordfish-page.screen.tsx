import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { HowTo } from "../../seo/component/how-to.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { TechniqueLink } from "../component/technique-link.component.tsx";
import { TechniqueNavigation } from "../component/technique-navigation.component.tsx";
import { TechniquePageHeader } from "../component/technique-page-header.component.tsx";
import { TechniqueWorkedExample } from "../component/technique-worked-example.component.tsx";
import { sashimiSwordfishPageMetadata } from "../metadata/sashimi-swordfish-page.metadata.ts";

const EXAMPLE_BOARD =
  "43..18.755.8..7.4171..5428.2748.5.16..57.182418..425.78..17.45.951483762.4752.1.8";

const HOW_TO_STEPS = [
  {
    name: "Look for a thin base line",
    text: "Find three lines where a digit’s candidates mostly line up across three cover lines, but one base line has only one candidate inside them.",
  },
  {
    name: "Find that base line’s leftover candidate",
    text: "Confirm the thin base line has exactly one more candidate for the digit, sitting outside the three cover lines. That is the fin.",
  },
  {
    name: "Check which cells share the fin’s box",
    text: "Look at the cells inside the cover lines, outside the three base lines, and keep only the ones that also share a box with the fin.",
  },
  {
    name: "Eliminate the digit there",
    text: "Remove the digit from that narrower set of cells, remembering that cells inside a base line itself are never eliminated.",
  },
];

const FAQ_ENTRIES = [
  {
    question: "How is this different from a Finned Swordfish?",
    answer:
      "A Finned Swordfish keeps all three base lines at their full corner count and adds one stray candidate. A Sashimi Swordfish instead lets one base line drop to a single cover-line candidate, with the fin taking the place of the missing one.",
  },
  {
    question: "Does the sashimi cut change where eliminations land?",
    answer:
      "No. Eliminations still land only on cells inside the cover lines that also share the fin’s box. The cut changes how thin the base lines are, not the elimination rule.",
  },
  {
    question: "What comes after the fish family in difficulty?",
    answer:
      "The wing patterns — XY-Wing, XYZ-Wing and W-Wing — which reason about bivalue cells and strong links rather than rows and columns of the same digit.",
  },
];

const SOURCES = [
  {
    work: "Finned/Sashimi Swordfish",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_fishfs.php#fbf3",
  },
  {
    work: "Sashimi Swordfish",
    publisher: "Sudopedia",
    url: "http://sudopedia.enjoysudoku.com/Sashimi_Swordfish.html",
  },
];

export const SashimiSwordfishPage = () => (
  <main>
    <PageHero>
      <TechniquePageHeader metadata={sashimiSwordfishPageMetadata} sources={SOURCES} />
      <p className="page-hero__lead">
        A finned Swordfish with a corner missing. Erase the digit only in cells the fin sees.
      </p>
      <TechniqueWorkedExample
        board={EXAMPLE_BOARD}
        technique={SolutionTechniqueEnum.SashimiSwordfish}
      >
        The digit 3 has base rows 4, 5 and 9 over cover columns 1, 5 and 8. Row 4 has only r4c5 in
        those columns, plus a fin at r4c7. The solver removes the 3 from r6c8.
      </TechniqueWorkedExample>
    </PageHero>
    <p>
      A Sashimi Swordfish is the three-line sashimi pattern: one of the three base lines is missing
      a candidate at one of the cover lines, but the fish still proves the same finned-style
      eliminations once the fin’s box is found.
    </p>
    <h2>Worked example</h2>
    <p>
      The digit 3 fits in two cells of each base row. In row 5 they are r5c1 and r5c5, in row 9 they
      are r9c1 and r9c8, all of them in cover columns 1, 5 and 8. In row 4 they are r4c5 and r4c7.
      Column 7 is not a cover column, so r4c7 is the fin. The corner that would sit beside it, r4c8,
      already holds a 1, so row 4 has only one cell in the cover columns. That is the sashimi cut.
    </p>
    <p>
      r6c8 is in cover column 8 and in the same box as the fin. It could hold 3 or 9 before the
      deduction. If the fin r4c7 is 3, r6c8 cannot be 3, because they share a box. If the fin is not
      3, row 4 has its 3 in r4c5. Then r5c5 cannot be 3, so row 5 has its 3 in r5c1. Then r9c1
      cannot be 3, so row 9 has its 3 in r9c8, which shares column 8 with r6c8. Either way 3 is
      impossible in r6c8. The solver removes the 3 and leaves 9 behind.
    </p>
    <h2>When a Sashimi Swordfish applies</h2>
    <p>
      A Finned Swordfish keeps all three base lines close to a full Swordfish shape, with one stray
      candidate acting as a fin. A Sashimi Swordfish is thinner: one of the base lines has a
      candidate that would normally sit inside the three cover lines, but instead sits outside them,
      so that base line contributes only one cover-line cell rather than two or three. The line has
      been “cut”, in the same sense as the Sashimi X-Wing, and the displaced candidate becomes the
      fin.
    </p>
    <p>
      The proof is unchanged from any other finned fish. Every cell that sits inside the three cover
      lines, outside the three base lines, and shares a unit with the fin, cannot hold the digit —
      because either the fin holds it, or the base lines settle back into a shape that covers the
      cell some other way. The sashimi cut only changes how thin the base lines are allowed to be,
      not the elimination rule itself.
    </p>
    <p>
      As with the X-Wing’s sashimi variant, this pattern is stricter to confirm than a regular
      Finned Swordfish, since one base line is down to a single relevant candidate, but it still
      reaches real eliminations that a plain three-by-three Swordfish would miss.
    </p>
    <h2>How to spot a Sashimi Swordfish</h2>
    <HowTo name="How to spot a Sashimi Swordfish in Sudoku" steps={HOW_TO_STEPS} />
    <h2>Common mistakes</h2>
    <ul>
      <li>
        Requiring every base line to reach two or three of the cover lines. A sashimi cut means one
        base line only reaches one.
      </li>
      <li>
        Eliminating the digit from a cell that sits inside one of the base lines. Base-line cells
        are exactly where the digit may still legally go.
      </li>
      <li>
        Missing that the fin has to fall in a single box shared with the target cells. If the fin’s
        remaining candidates spread across more than one box, the pattern does not qualify.
      </li>
      <li>
        Confusing which line is base and which is cover. The sashimi cut always applies to a base
        line losing a cover-line candidate, not the other way around.
      </li>
    </ul>
    <h2>Related techniques</h2>
    <p>
      Read <TechniqueLink technique={SolutionTechniqueEnum.FinnedSwordfish} /> first, since a
      sashimi is the case where the fin replaces a missing corner, and compare it with the two-line{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.SashimiXWing} />. The underlying fish is the
      ordinary <TechniqueLink technique={SolutionTechniqueEnum.Swordfish} />.
    </p>
    <FaqPage heading="Sashimi Swordfish FAQ" entries={FAQ_ENTRIES} />
    <Sources entries={SOURCES} />
    <TechniqueNavigation technique={SolutionTechniqueEnum.SashimiSwordfish} />
  </main>
);

import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { HowTo } from "../../seo/component/how-to.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { TechniqueLink } from "../component/technique-link.component.tsx";
import { TechniqueNavigation } from "../component/technique-navigation.component.tsx";
import { TechniquePageHeader } from "../component/technique-page-header.component.tsx";
import { TechniqueWorkedExample } from "../component/technique-worked-example.component.tsx";
import { sashimiXWingPageMetadata } from "../metadata/sashimi-x-wing-page.metadata.ts";

const EXAMPLE_BOARD =
  "...6295.35.2.7316996351.2.72589413763147869257963528146.913.452.3.26.798.2..9.631";

const HOW_TO_STEPS = [
  {
    name: "Find a base line with one corner and a fin",
    text: "Find a row or column with a digit in one cell on a cover line and in one more cell, the fin, outside the cover lines. The fin sits in the box where the second corner is missing.",
  },
  {
    name: "Find the second base line",
    text: "Find a parallel line where the digit fits only on the two cover lines. It must have a candidate on the cover line that the first line misses.",
  },
  {
    name: "Check which cells share the fin’s box",
    text: "Look at the cells inside the cover lines, outside the two base lines, and keep only the ones that also share a box with the fin.",
  },
  {
    name: "Eliminate the digit there",
    text: "Remove the digit from that narrower set of cells. The missing corner does not widen the elimination; it only changes how the base lines are justified.",
  },
];

const FAQ_ENTRIES = [
  {
    question: "Why is it called Sashimi?",
    answer:
      "The name follows a common convention in fish-pattern terminology: a normal fin is a small extra piece attached to the fish, while a sashimi fish has had one of its own corner cells cut away, leaving a thinner shape that still functions.",
  },
  {
    question: "Does a Sashimi X-Wing eliminate more or less than a Finned X-Wing?",
    answer:
      "Neither, in general. Both restrict eliminations to cells that share the fin’s box. The difference is only in how the base lines are shaped, not in how far the elimination reaches once the fin is found.",
  },
  {
    question: "How does this relate to a Sashimi Swordfish?",
    answer:
      "A Sashimi Swordfish applies the same missing-corner idea to a three-line fish instead of two. The Sashimi Swordfish page walks through that larger version.",
  },
];

const SOURCES = [
  {
    work: "Finned/Sashimi X-Wing",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_fishfs.php#fbf2",
  },
  {
    work: "Sashimi X-Wing",
    publisher: "Sudopedia",
    url: "http://sudopedia.enjoysudoku.com/Sashimi_X-Wing.html",
  },
];

export const SashimiXWingPage = () => (
  <main>
    <PageHero>
      <TechniquePageHeader metadata={sashimiXWingPageMetadata} sources={SOURCES} />
      <p className="page-hero__lead">
        A finned X-Wing with a corner missing. Erase the digit only in cells the fin sees.
      </p>
      <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.SashimiXWing}>
        The digit 8 has base rows 2 and 7 over cover columns 2 and 4. Row 2 has both corners. Row 7
        has only its column-2 corner, plus a fin at r7c6. The solver removes the 8 from r9c4.
      </TechniqueWorkedExample>
    </PageHero>
    <p>
      A Sashimi X-Wing is a finned X-Wing where the base line with the fin is missing its second
      corner. That line has one corner and the fin, yet the pattern still forces the same kind of
      eliminations as an ordinary finned fish.
    </p>
    <h2>Worked example</h2>
    <p>
      In row 2, the digit 8 fits in two cells, r2c2 and r2c4, one in each cover column. In row 7 it
      also fits in two cells: r7c2, which is in cover column 2, and r7c6, which is in neither cover
      column. r7c6 is the fin. The fourth corner of the rectangle would be r7c4, but that cell
      already holds a 1. This is the missing corner, and the fin sits in the same box.
    </p>
    <p>
      r9c4 is in cover column 4 and in the same box as the fin. It could hold 4 or 8 before the
      deduction. If the fin r7c6 is 8, r9c4 cannot be 8, because they share a box. If the fin is not
      8, row 7 has its 8 in r7c2. Then r2c2 cannot be 8, so row 2 has its 8 in r2c4, which shares
      column 4 with r9c4. Either way 8 is impossible in r9c4. The solver removes the 8 and leaves 4
      behind.
    </p>
    <h2>When a Sashimi X-Wing applies</h2>
    <p>
      An ordinary finned X-Wing keeps both base lines close to the plain X-Wing shape: each line has
      its corner cell inside the two cover lines, and one line has an extra fin outside them. A
      Sashimi X-Wing goes one step further by letting a base line drop its corner cell in one of the
      cover lines altogether, so that line contributes only one candidate cell rather than two. The
      missing corner is “cut away”, which is where the sashimi name comes from.
    </p>
    <p>
      The two-branch argument still works. One base line has candidates only on the cover lines. The
      other has one candidate on a cover line plus a fin outside them. Whichever way the digit
      actually falls — at the lone cell, at the other line’s cover cell, or at the fin — any cell in
      a cover line, outside both base lines, that shares the fin’s box is ruled out, for the same
      either/or reason as a regular finned fish.
    </p>
    <h2>How to spot a Sashimi X-Wing</h2>
    <HowTo name="How to spot a Sashimi X-Wing in Sudoku" steps={HOW_TO_STEPS} />
    <h2>Common mistakes</h2>
    <ul>
      <li>
        Requiring both base lines to have a full corner pair. A Sashimi fish is defined by one base
        line having only a single candidate cell in the cover lines.
      </li>
      <li>
        Forgetting to check the fin’s box against the elimination target. The missing corner does
        not change that requirement; it is identical to a regular finned fish.
      </li>
      <li>
        Confusing a Sashimi X-Wing with a plain finned one. If both base lines still have a full
        corner pair inside the cover lines, the extra cell is an ordinary fin, not a sashimi cut.
      </li>
      <li>
        Assuming the missing corner means the digit is already solved for that line. It only means
        the digit has one home there among the cover lines. Any other candidate in that line is a
        fin.
      </li>
    </ul>
    <h2>Related techniques</h2>
    <p>
      A sashimi fish is a special case of the{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.FinnedXWing} />, which in turn extends the
      plain <TechniqueLink technique={SolutionTechniqueEnum.XWing} />. For the three-line version of
      the same trick, see <TechniqueLink technique={SolutionTechniqueEnum.SashimiSwordfish} />.
    </p>
    <FaqPage heading="Sashimi X-Wing FAQ" entries={FAQ_ENTRIES} />
    <Sources entries={SOURCES} />
    <TechniqueNavigation technique={SolutionTechniqueEnum.SashimiXWing} />
  </main>
);

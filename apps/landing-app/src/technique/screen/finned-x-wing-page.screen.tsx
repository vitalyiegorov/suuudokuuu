import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { HowTo } from "../../seo/component/how-to.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { TechniqueLink } from "../component/technique-link.component.tsx";
import { TechniqueNavigation } from "../component/technique-navigation.component.tsx";
import { TechniquePageHeader } from "../component/technique-page-header.component.tsx";
import { TechniqueWorkedExample } from "../component/technique-worked-example.component.tsx";
import { finnedXWingPageMetadata } from "../metadata/finned-x-wing-page.metadata.ts";

const EXAMPLE_BOARD =
  "953168742862734..1417..28367.6..3.2...1.4...7..5.7..6..38.2..74.7438.2.96294.7...";

const HOW_TO_STEPS = [
  {
    name: "Look for an almost-X-Wing",
    text: "Find two rows where a digit’s candidates mostly line up in the same two columns, but one row has exactly one extra candidate cell outside those columns.",
  },
  {
    name: "Identify the fin",
    text: "The extra candidate cell is the fin. If that row has two extra cells, both are fins, and a cell is cleared only when it sees both.",
  },
  {
    name: "Find cells that see both a cover line and the fin",
    text: "Look at the cells the ordinary X-Wing would have cleared, and keep only the ones that also share a box with the fin.",
  },
  {
    name: "Eliminate the digit from those cells only",
    text: "Remove the digit from that narrower set of cells. Cells that see a cover line but not the fin are not provably clear.",
  },
];

const FAQ_ENTRIES = [
  {
    question: "Can a base line have more than one fin?",
    answer:
      "Some solvers allow several fin cells as long as they all sit in the same box, which keeps the shared-visibility argument intact. A single fin, as in the worked example, is the simplest and most common case.",
  },
  {
    question: "Why does the elimination only reach one cell here?",
    answer:
      "Because r7c7 was the only cell, outside the base rows, that both carried the digit and shared a box with the fin. A different board could have several such cells.",
  },
  {
    question: "Does a Finned X-Wing ever collapse back into a plain X-Wing?",
    answer:
      "Yes. If the fin candidate is removed by some other deduction, the row goes back to exactly two candidate cells and the pattern becomes an ordinary X-Wing with the wider set of eliminations.",
  },
  {
    question: "How does a Finned X-Wing relate to a Sashimi X-Wing?",
    answer:
      "A Sashimi X-Wing is a finned X-Wing whose fin line is missing one of its corners. The Sashimi X-Wing page covers that variant directly.",
  },
];

const SOURCES = [
  {
    work: "Finned/Sashimi X-Wing",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_fishfs.php#fbf2",
  },
  {
    work: "Finned X-Wing",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Finned_X_Wing",
  },
];

export const FinnedXWingPage = () => (
  <main>
    <PageHero>
      <TechniquePageHeader metadata={finnedXWingPageMetadata} sources={SOURCES} />
      <p className="page-hero__lead">
        An X-Wing with one extra candidate, the fin. Erase the digit only in cells it sees.
      </p>
      <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.FinnedXWing}>
        The digit 1 forms an X-Wing on rows 4 and 9 across columns 5 and 7, but row 9 also carries 1
        at r9c8 — the fin. Because r7c7 shares the fin’s box, the solver reports an elimination
        there.
      </TechniqueWorkedExample>
    </PageHero>
    <p>
      A Finned X-Wing is an X-Wing that has picked up one extra candidate cell, called a fin, in one
      of its base rows or columns, and still supports a smaller but safe set of eliminations near
      that fin.
    </p>
    <h2>Worked example</h2>
    <p>
      In row 4, the digit 1 is a candidate at r4c5 and r4c7. In row 9, it is a candidate at r9c5 and
      r9c7 as well — the same two columns — which is exactly an X-Wing shape. Row 9 also carries 1
      at r9c8, a third cell outside columns 5 and 7. That third candidate is the fin: it stops the
      pattern from eliminating 1 across the whole of columns 5 and 7, because row 9 might end up
      placing its 1 at the fin instead of at r9c5 or r9c7.
    </p>
    <p>
      r9c8 sits in the bottom-right box together with r7c7, r8c7 and the rest of that 3×3 block.
      r7c7 was carrying 1, 5 and 6 before the deduction. If the fin at r9c8 holds 1, r7c7 cannot,
      because they share a box. If the fin does not hold 1, row 9 falls back to the clean X-Wing on
      columns 5 and 7, and r7c7 cannot hold 1 for that reason instead. Either way 1 is impossible at
      r7c7, so the solver removes it and leaves 5 and 6 behind.
    </p>
    <h2>When a Finned X-Wing applies</h2>
    <p>
      A plain X-Wing needs exactly two candidate cells in each of its two base rows. Real boards are
      less tidy than that, and a digit often has a third candidate cell in one of the rows, sitting
      outside the two shared columns. That extra cell is the fin. A fin does not automatically break
      the pattern; it just means the digit could be placed there instead of at the fish’s corner in
      that row, so the clean rectangle logic no longer covers the whole cover line unconditionally.
    </p>
    <p>
      What still holds is narrower but genuine: any cell that would be eliminated by the ordinary
      X-Wing, and that also shares the fin’s box, cannot hold the digit either way. If the fin turns
      out to hold the digit, that cell is eliminated because it sees the fin. If the fin does not
      hold the digit, the row collapses back into a clean X-Wing and the cell is eliminated by the
      ordinary rectangle logic. Either branch removes the candidate, so the elimination is safe even
      though the fin’s own value is still unknown.
    </p>
    <h2>How to spot a Finned X-Wing</h2>
    <HowTo name="How to spot a Finned X-Wing in Sudoku" steps={HOW_TO_STEPS} />
    <h2>Common mistakes</h2>
    <ul>
      <li>
        Eliminating the digit from the whole cover line, as a clean X-Wing would. A finned pattern
        only clears cells that also see the fin.
      </li>
      <li>
        Ignoring a second fin. If the row has two extra candidates, a cell is cleared only when it
        sees both.
      </li>
      <li>
        Forgetting to check the box. A cell to clear is outside the fin’s row and in another column,
        so sharing the fin’s box is the only way it can see the fin.
      </li>
      <li>
        Treating the fin as a placement. The fin is still just a candidate; the technique never
        decides whether it holds the digit, only that either outcome clears the target cells.
      </li>
    </ul>
    <h2>Related techniques</h2>
    <p>
      Start from a plain <TechniqueLink technique={SolutionTechniqueEnum.XWing} /> and add one fin
      to get this pattern. If the fin is the only thing separating you from a smaller X-Wing, read{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.SashimiXWing} />, and for the three-line
      version see <TechniqueLink technique={SolutionTechniqueEnum.FinnedSwordfish} />.
    </p>
    <FaqPage heading="Finned X-Wing FAQ" entries={FAQ_ENTRIES} />
    <Sources entries={SOURCES} />
    <TechniqueNavigation technique={SolutionTechniqueEnum.FinnedXWing} />
  </main>
);

import { Trans, useLingui } from "@lingui/react/macro";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { HowTo } from "../../seo/component/how-to.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { TechniqueLink } from "../component/technique-link.component.tsx";
import { TechniqueNavigation } from "../component/technique-navigation.component.tsx";
import { TechniquePageHeader } from "../component/technique-page-header.component.tsx";
import { TechniqueWorkedExample } from "../component/technique-worked-example.component.tsx";
import { hiddenSinglePageMetadata } from "../metadata/hidden-single-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const EXAMPLE_BOARD =
  ".67..1.82.54..8.711827.3.4.491..685783657.12.27581..3.748192.6.629.8571.513..7298";

const SOURCES = [
  {
    work: "Singles: Hidden Single",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_singles.php#h1",
  },
  {
    work: "Hidden Single",
    publisher: "Sudopedia",
    url: "http://sudopedia.enjoysudoku.com/Hidden_Single.html",
  },
];

interface Props {
  readonly locale: LocaleType;
}

export const HiddenSinglePage = ({ locale }: Props) => {
  activateLocale(locale);
  const { t } = useLingui();

  const howToSteps = [
    {
      name: t`Pick a digit, not a cell`,
      text: (
        <Trans>
          Choose a digit that already appears several times on the board. The more copies exist, the
          more units it is blocked from.
        </Trans>
      ),
    },
    {
      name: t`Sweep the box with rows and columns`,
      text: (
        <Trans>
          For a box that still needs your digit, trace the three rows and three columns crossing it.
          Every line that already contains the digit rules out three cells of the box.
        </Trans>
      ),
    },
    {
      name: t`Count the surviving cells`,
      text: (
        <Trans>
          If exactly one cell in the unit can still hold the digit, you have a hidden single. Two or
          more survivors may still be useful later as a pointing pair or a hidden pair.
        </Trans>
      ),
    },
    {
      name: t`Place it and repeat for the same digit`,
      text: (
        <Trans>
          A newly placed digit blocks a fresh row, column and box, so re-sweep the same digit across
          the rest of the grid before switching to another one.
        </Trans>
      ),
    },
  ];

  const faqEntries = [
    {
      question: <Trans>How is a hidden single different from a naked single?</Trans>,
      answer: (
        <Trans>
          A naked single is proved from inside the cell: one candidate remains. A hidden single is
          proved from inside the unit: one cell remains for a given digit. A cell can be a hidden
          single while still displaying three or four candidates.
        </Trans>
      ),
    },
    {
      question: <Trans>Which unit should I scan first for hidden singles?</Trans>,
      answer: (
        <Trans>
          Boxes are the fastest because six lines cross each one, but a full sweep must cover rows
          and columns too. Puzzles that feel stuck usually contain a hidden single in a row or
          column that was never checked.
        </Trans>
      ),
    },
    {
      question: <Trans>Do I need pencil marks to find hidden singles?</Trans>,
      answer: (
        <Trans>
          No. Cross-hatching, where you trace the rows and columns that already contain a digit,
          finds hidden singles without any notes at all, and it is the classic pencil-free scanning
          method.
        </Trans>
      ),
    },
    {
      question: <Trans>Can one cell be a hidden single for two different digits?</Trans>,
      answer: (
        <Trans>
          No. If two digits both had that cell as their only home in the same unit, the puzzle would
          have no solution. Seeing that situation means an earlier placement was wrong.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <TechniquePageHeader metadata={hiddenSinglePageMetadata} sources={SOURCES} />
        <p className="page-hero__lead">
          <Trans>
            When a digit fits only one cell of a row, column or box, it goes in that cell.
          </Trans>
        </p>
        <TechniqueWorkedExample
          board={EXAMPLE_BOARD}
          technique={SolutionTechniqueEnum.HiddenSingle}
        >
          <Trans>
            In column 5, the digit 3 fits only r4c5. Every other empty cell of the column already
            sees a 3, so the solver places 3 there.
          </Trans>
        </TechniqueWorkedExample>
      </PageHero>
      <p>
        <Trans>
          A hidden single is a digit that can legally go in only one cell of a row, column or box,
          so that cell must take the digit even though it still shows other candidates. Some guides
          call it a unique candidate or a pinned digit.
        </Trans>
      </p>
      <h2>
        <Trans>Worked example</Trans>
      </h2>
      <p>
        <Trans>
          Column 5 already contains 7, 1, 9 and 8, so it still needs 2, 3, 4, 5 and 6 across its
          five empty cells: r1c5, r2c5, r3c5, r4c5 and r9c5. Now follow the digit 3. The top-middle
          box already has a 3 at r3c6, which blocks r1c5, r2c5 and r3c5. Row 9 already has a 3 at
          r9c3, which blocks r9c5. Only r4c5 is left, so 3 goes there.
        </Trans>
      </p>
      <p>
        <Trans>
          The point worth absorbing is that r4c5 was never a naked single: it still had 2 as a
          candidate at the moment of the deduction. Reading the cell alone would have told you
          nothing. Reading the digit across the unit solved it in one pass.
        </Trans>
      </p>
      <h2>
        <Trans>When a hidden single applies</Trans>
      </h2>
      <p>
        <Trans>
          Each of the nine digits has to appear exactly once in every row, column and box. That
          gives you a second way to reason. Instead of asking “what can go in this cell?”, you ask
          “where can this digit go in this unit?”. When the answer is a single cell, the placement
          is forced regardless of how many other candidates that cell carries.
        </Trans>
      </p>
      <p>
        <Trans>
          Hidden singles are the most common non-trivial move in Sudoku and the technique most
          beginners skip, because pencil marks make a cell with four candidates look unsolvable.
          They are especially frequent inside boxes, where the three crossing rows and three
          crossing columns cut a digit down quickly.
        </Trans>
      </p>
      <p>
        <Trans>
          You can often spot a hidden single directly, and eliminating candidates can reveal more.
          Full houses, naked singles and hidden singles come first in the Suuudokuuu solving order.
          Only when the board runs out of all three does the engine reach for intersections and
          subsets.
        </Trans>
      </p>
      <h2>
        <Trans>How to spot a hidden single</Trans>
      </h2>
      <HowTo name={t`How to spot a hidden single in Sudoku`} steps={howToSteps} />
      <h2>
        <Trans>Common mistakes</Trans>
      </h2>
      <ul>
        <li>
          <Trans>
            Only scanning boxes. Hidden singles hide in rows and columns just as often, and those
            are the ones most solvers miss.
          </Trans>
        </li>
        <li>
          <Trans>
            Assuming a cell with several pencil marks cannot be solved. The whole point of the
            technique is that the winning argument comes from the unit, not from the cell.
          </Trans>
        </li>
        <li>
          <Trans>
            Forgetting that a hidden single also removes every other candidate from the cell. Update
            those pencil marks or you will trip over stale notes later.
          </Trans>
        </li>
        <li>
          <Trans>
            Sweeping one digit and moving on. Placing it changes the picture for that same digit
            elsewhere on the board.
          </Trans>
        </li>
      </ul>
      <h2>
        <Trans>Related techniques</Trans>
      </h2>
      <p>
        <Trans>
          A hidden single is the digit-first twin of{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.NakedSingle} />, and a{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.FullHouse} /> is what either one becomes
          when only one blank is left in the unit. When no single is available,{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.PointingPair} /> is usually the next
          elimination to look for.
        </Trans>
      </p>
      <FaqPage heading={<Trans>Hidden single FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
      <TechniqueNavigation technique={SolutionTechniqueEnum.HiddenSingle} />
    </main>
  );
};

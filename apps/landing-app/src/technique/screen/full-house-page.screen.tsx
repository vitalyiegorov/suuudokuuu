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
import { fullHousePageMetadata } from "../metadata/full-house-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const EXAMPLE_BOARD =
  "..1..6..5.....5..18521937647956.21382149386576....1942147..95865238674199..514..3";

const SOURCES = [
  {
    work: "Singles: Full House",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_singles.php#fh",
  },
  {
    work: "Full House",
    publisher: "Sudopedia",
    url: "http://sudopedia.enjoysudoku.com/Full_House.html",
  },
];

interface Props {
  readonly locale: LocaleType;
}

export const FullHousePage = ({ locale }: Props) => {
  activateLocale(locale);
  const { t } = useLingui();

  const howToSteps = [
    {
      name: t`Scan for units with one blank`,
      text: (
        <Trans>
          Run your eye along each row, then each column, then each box, and stop at the first unit
          that has a single empty cell.
        </Trans>
      ),
    },
    {
      name: t`Read the digits already present`,
      text: (
        <Trans>
          List the eight digits written in that unit. Reading them in board order is faster than
          trying to hold them in memory.
        </Trans>
      ),
    },
    {
      name: t`Name the missing digit`,
      text: (
        <Trans>
          Compare your list against 1 to 9. Exactly one digit is absent, and that digit is the
          answer for the empty cell.
        </Trans>
      ),
    },
    {
      name: t`Place it and rescan the crossing units`,
      text: (
        <Trans>
          Writing the digit often reduces the crossing row, column or box to one blank as well, so
          immediately re-check all three units that pass through the cell you just filled.
        </Trans>
      ),
    },
  ];

  const faqEntries = [
    {
      question: <Trans>Is a full house the same as a naked single?</Trans>,
      answer: (
        <Trans>
          Every full house is also a naked single, but not every naked single is a full house. A
          full house is recognised from the digits in one unit, while a naked single generally needs
          candidates from all three units that cross the cell.
        </Trans>
      ),
    },
    {
      question: <Trans>Do I need pencil marks to use a full house?</Trans>,
      answer: (
        <Trans>
          No. You only read the digits already in one row, column or box, which is why it is the
          first thing to look for when you pick a partly solved grid back up.
        </Trans>
      ),
    },
    {
      question: <Trans>Why do solvers rank a full house as the easiest technique?</Trans>,
      answer: (
        <Trans>
          Difficulty ranking in a Sudoku engine reflects how much work a deduction costs. A full
          house needs one pass over nine cells, so it sits at the top of the order and is tried
          before naked singles, hidden singles and everything else.
        </Trans>
      ),
    },
    {
      question: <Trans>How many full houses does a typical puzzle contain?</Trans>,
      answer: (
        <Trans>
          Very few at the start and many at the end. Hard puzzles usually offer none until the
          middle of the solve, while gentle puzzles can open with one or two, and almost every
          puzzle finishes with a run of them.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <TechniquePageHeader metadata={fullHousePageMetadata} sources={SOURCES} />
        <p className="page-hero__lead">
          <Trans>
            When a row, column or box has one empty cell left, the missing digit goes there.
          </Trans>
        </p>
        <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.FullHouse}>
          <Trans>
            Row 4 holds eight digits and one blank, r4c5. The green 4 is the digit that was missing.
            The highlighted cells are the row the Suuudokuuu solver used as its reason.
          </Trans>
        </TechniqueWorkedExample>
      </PageHero>
      <p>
        <Trans>
          A full house is a row, column or box in which exactly one cell is still empty, and the
          digit that belongs in it is simply the one value that unit has not used yet.
        </Trans>
      </p>
      <h2>
        <Trans>Worked example</Trans>
      </h2>
      <p>
        <Trans>
          Row 4 of this position reads 7, 9, 5, 6, blank, 2, 1, 3 and 8. Comparing that list against
          1 to 9 leaves exactly one absent digit, 4, so r4c5 takes 4. No other cell in the grid
          needs to be examined and no pencil marks are involved.
        </Trans>
      </p>
      <p>
        <Trans>
          The board above is not a drawing. The grid string is handed to the technique engine that
          ships inside the Suuudokuuu app, and the highlighted reason cells, the placed digit and
          the coordinates listed under the board are exactly what the engine returned for this
          position at build time. If the engine ever stopped reporting a full house here, this page
          would fail to build.
        </Trans>
      </p>
      <h2>
        <Trans>When a full house applies</Trans>
      </h2>
      <p>
        <Trans>
          Sudoku has one rule: every row, every column and every 3×3 box holds each digit from 1 to
          9 exactly once. That rule makes a unit with a single empty cell answer itself. Eight of
          the nine digits are already on the board, so the ninth has nowhere else to go and the cell
          can be filled without looking at anything outside the unit.
        </Trans>
      </p>
      <p>
        <Trans>
          Full houses turn up in three situations. They are common at the end of a puzzle when the
          grid is nearly complete, they appear the moment you place a digit that happened to be a
          unit’s second-to-last value, and easy puzzles often ship with one or two already on the
          board. Because a full house costs a single count to verify, Suuudokuuu’s technique engine
          ranks it as the very first strategy to try, ahead of the naked single.
        </Trans>
      </p>
      <p>
        <Trans>
          The technique is worth naming even though it looks trivial. When a solver reports that a
          puzzle was finished with nothing but full houses and singles, that is a precise statement
          about difficulty: no candidate bookkeeping was ever required.
        </Trans>
      </p>
      <h2>
        <Trans>How to spot a full house</Trans>
      </h2>
      <HowTo name={t`How to spot a full house in Sudoku`} steps={howToSteps} />
      <h2>
        <Trans>Common mistakes</Trans>
      </h2>
      <ul>
        <li>
          <Trans>
            Counting empty cells instead of missing digits, which turns a one-second check into a
            guess.
          </Trans>
        </li>
        <li>
          <Trans>
            Stopping after one placement. Full houses cascade, and the next one is usually adjacent
            to the cell you just filled.
          </Trans>
        </li>
        <li>
          <Trans>
            Applying the technique on a grid that already contains a mistake. A full house is only
            as trustworthy as the eight digits you are reading, so a wrong digit earlier in the
            solve produces a confident wrong answer here.
          </Trans>
        </li>
        <li>
          <Trans>
            Treating a box with one blank as less reliable than a row with one blank. All three unit
            types work identically.
          </Trans>
        </li>
      </ul>
      <h2>
        <Trans>Related techniques</Trans>
      </h2>
      <p>
        <Trans>
          A full house is the degenerate case of two bigger ideas:{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.NakedSingle} /> fills a cell that has one
          candidate left, and <TechniqueLink technique={SolutionTechniqueEnum.HiddenSingle} /> fills
          the only cell where a digit still fits. Reach for those two the moment no unit is down to
          a single blank, and use <TechniqueLink technique={SolutionTechniqueEnum.PointingPair} />{" "}
          once they stall.
        </Trans>
      </p>
      <FaqPage heading={<Trans>Full house FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
      <TechniqueNavigation technique={SolutionTechniqueEnum.FullHouse} />
    </main>
  );
};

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
import { nakedSinglePageMetadata } from "../metadata/naked-single-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const EXAMPLE_BOARD =
  "9.3.68..2862.34.514.7..28367.68.3.252816453973.527..68.38.2.674.7438.2.96294.7..3";

const SOURCES = [
  {
    work: "Singles: Naked Single",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_singles.php#n1",
  },
  {
    work: "Naked Single",
    publisher: "Sudopedia",
    url: "http://sudopedia.enjoysudoku.com/Naked_Single.html",
  },
];

interface Props {
  readonly locale: LocaleType;
}

export const NakedSinglePage = ({ locale }: Props) => {
  activateLocale(locale);
  const { t } = useLingui();

  const howToSteps = [
    {
      name: t`Choose a promising empty cell`,
      text: (
        <Trans>
          Prefer cells sitting in a crowded row, column or box. The more digits already surround a
          cell, the fewer candidates it can have.
        </Trans>
      ),
    },
    {
      name: t`Eliminate along the row and the column`,
      text: (
        <Trans>
          Read the row across and the column down, crossing off each digit you meet. Most cells fall
          apart at this stage.
        </Trans>
      ),
    },
    {
      name: t`Eliminate inside the box`,
      text: (
        <Trans>
          Add the digits in the surrounding 3×3 box. This third pass is the one people skip, and it
          is often the pass that removes the last competing candidate.
        </Trans>
      ),
    },
    {
      name: t`Place the survivor and re-scan its neighbours`,
      text: (
        <Trans>
          If exactly one digit survives, write it and immediately re-check the twenty cells that can
          see it, because a naked single very often creates another one.
        </Trans>
      ),
    },
  ];

  const faqEntries = [
    {
      question: <Trans>What is the difference between a naked single and a hidden single?</Trans>,
      answer: (
        <Trans>
          A naked single has one candidate in the cell. A hidden single may have several candidates
          in the cell, but one of those digits fits nowhere else in the row, column or box, so it
          must be placed there anyway.
        </Trans>
      ),
    },
    {
      question: <Trans>Is a naked single also called a sole candidate?</Trans>,
      answer: (
        <Trans>
          Yes. “Sole candidate”, “forced cell” and “singleton” all describe the same deduction.
          Suuudokuuu reports it as Naked Single so that its move log matches the vocabulary used by
          most solving guides.
        </Trans>
      ),
    },
    {
      question: <Trans>Do I have to write pencil marks to find naked singles?</Trans>,
      answer: (
        <Trans>
          Not necessarily. On a busy grid you can often run the three eliminations in your head.
          Pencil marks become worthwhile once the easy placements dry up and you need to see subsets
          and intersections.
        </Trans>
      ),
    },
    {
      question: <Trans>Can a puzzle be solved with naked singles alone?</Trans>,
      answer: (
        <Trans>
          Some can, and those are the puzzles most apps grade as very easy. Anything harder
          eventually stalls, and you then need hidden singles, intersections or subsets to create
          the next naked single.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <TechniquePageHeader metadata={nakedSinglePageMetadata} sources={SOURCES} />
        <p className="page-hero__lead">
          <Trans>An empty cell with one candidate left. That candidate is the answer.</Trans>
        </p>
        <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.NakedSingle}>
          <Trans>
            The Suuudokuuu solver places 4 in r1c8. Every other digit is blocked by row 1, column 8
            or the top-right box, the highlighted cells.
          </Trans>
        </TechniqueWorkedExample>
      </PageHero>
      <p>
        <Trans>
          A naked single is an empty cell with just one candidate left, and that candidate is the
          answer. The other digits are ruled out by placed digits or by earlier deductions. It is
          also called a sole candidate.
        </Trans>
      </p>
      <h2>
        <Trans>Worked example</Trans>
      </h2>
      <p>
        <Trans>
          Look only at r1c8. Row 1 already holds 9, 3, 6, 8 and 2. Column 8 already holds 5, 3, 2,
          9, 6 and 7. The top-right box already holds 2, 5, 1, 8, 3 and 6. Put those three lists
          together and they cover 1, 2, 3, 5, 6, 7, 8 and 9. Only 4 is left, so 4 goes in r1c8.
        </Trans>
      </p>
      <p>
        <Trans>
          Note how little of the grid was needed: twenty cells at most, all of them visible from the
          target. That locality is why naked singles are cheap to scan for and why a solver tries
          them immediately after full houses.
        </Trans>
      </p>
      <h2>
        <Trans>When a naked single applies</Trans>
      </h2>
      <p>
        <Trans>
          Every cell in a Sudoku grid sits at the intersection of three units: one row, one column
          and one 3×3 box. A digit is a candidate for that cell only if it is absent from all three.
          Often those three units together hold eight different digits, and only one is left. If
          they hold fewer, an earlier elimination may have removed the other candidates.
        </Trans>
      </p>
      <p>
        <Trans>
          The word “naked” refers to how the deduction is read. You look at the cell, see one
          candidate and place it. Nothing about the other cells in the unit matters. That is the
          opposite of a hidden single, where the cell may show several candidates and the proof
          comes from the fact that no other cell in the unit can take a particular digit.
        </Trans>
      </p>
      <p>
        <Trans>
          Naked singles are the workhorse of every easy and medium puzzle. They also appear
          constantly as a follow-up: almost every elimination technique on this site is worth using
          precisely because the candidates it removes turn some nearby cell into a naked single.
        </Trans>
      </p>
      <h2>
        <Trans>How to spot a naked single</Trans>
      </h2>
      <HowTo name={t`How to spot a naked single in Sudoku`} steps={howToSteps} />
      <h2>
        <Trans>Common mistakes</Trans>
      </h2>
      <ul>
        <li>
          <Trans>
            Checking the row and column but forgetting the box, which leaves a phantom second
            candidate and stalls the solve.
          </Trans>
        </li>
        <li>
          <Trans>
            Confusing a naked single with a hidden single. If the cell shows two or more candidates
            and you are arguing about where a digit can go in the unit, you are using a hidden
            single instead.
          </Trans>
        </li>
        <li>
          <Trans>
            Trusting stale pencil marks. A naked single found from candidate notes you forgot to
            update after your last placement is simply a guess in disguise.
          </Trans>
        </li>
        <li>
          <Trans>
            Hunting for exotic patterns while naked singles are still on the board. They are always
            the cheaper move.
          </Trans>
        </li>
      </ul>
      <h2>
        <Trans>Related techniques</Trans>
      </h2>
      <p>
        <Trans>
          The easiest naked single is the last blank of a unit, which has its own page as a{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.FullHouse} />. Its mirror image is{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.HiddenSingle} />, which watches where one
          digit can go instead of what one cell can hold, and the first pattern worth learning after
          both is <TechniqueLink technique={SolutionTechniqueEnum.PointingPair} />.
        </Trans>
      </p>
      <FaqPage heading={<Trans>Naked single FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
      <TechniqueNavigation technique={SolutionTechniqueEnum.NakedSingle} />
    </main>
  );
};

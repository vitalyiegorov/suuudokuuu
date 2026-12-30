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
import { boxLineReductionPageMetadata } from "../metadata/box-line-reduction-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const EXAMPLE_BOARD =
  ".486.1.23.362...411.2.3486.2.1...63..8435621.36.12..846..8134.241.7623.8823...176";

const SOURCES = [
  {
    work: "Locked Candidates Type 2 (Claiming)",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_intersections.php#lc2",
  },
  {
    work: "Intersection Removal: Box Line Reduction",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Intersection_Removal#LBR",
  },
];

interface Props {
  readonly locale: LocaleType;
}

export const BoxLineReductionPage = ({ locale }: Props) => {
  activateLocale(locale);
  const { t } = useLingui();

  const howToSteps = [
    {
      name: t`Work along a line, not a box`,
      text: (
        <Trans>
          Pick a row or column that still needs a particular digit and list the cells on it where
          the digit is still possible.
        </Trans>
      ),
    },
    {
      name: t`Check whether the survivors share a box`,
      text: (
        <Trans>
          Two or three survivors that all fall inside the same 3×3 box is the pattern. Survivors
          spread over two boxes prove nothing.
        </Trans>
      ),
    },
    {
      name: t`Erase the digit from the rest of that box`,
      text: (
        <Trans>
          Remove the candidate from the six box cells that are not on the line. This is the opposite
          direction from a pointing pair.
        </Trans>
      ),
    },
    {
      name: t`Rescan the box for singles`,
      text: (
        <Trans>
          Check the cells you changed for naked singles. Then check whether the eliminated digit has
          only one place left in another row or column.
        </Trans>
      ),
    },
  ];

  const faqEntries = [
    {
      question: <Trans>Is box line reduction the same as a claiming candidate?</Trans>,
      answer: (
        <Trans>
          Yes. “Claiming”, “locked candidate type 2” and “line-box interaction” all describe this
          deduction. The line claims the digit and the box gives up its other cells.
        </Trans>
      ),
    },
    {
      question: <Trans>How is it different from a pointing pair?</Trans>,
      answer: (
        <Trans>
          A pointing pair reasons from the box and eliminates along the line. Box line reduction
          reasons from the line and eliminates inside the box. They use the same three-cell
          intersection in opposite directions.
        </Trans>
      ),
    },
    {
      question: <Trans>Can it involve three cells rather than two?</Trans>,
      answer: (
        <Trans>
          Yes. If all three cells of the overlap are the only homes for the digit on the line, the
          same elimination applies. Two or three survivors work identically.
        </Trans>
      ),
    },
    {
      question: <Trans>Why do I keep missing this pattern?</Trans>,
      answer: (
        <Trans>
          Because it is defined by what is absent from the rest of the line, and absences are harder
          to see than clusters. Keeping complete pencil marks, or scanning digit by digit along each
          line, makes it much easier to catch.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <TechniquePageHeader metadata={boxLineReductionPageMetadata} sources={SOURCES} />
        <p className="page-hero__lead">
          <Trans>
            If a line holds a digit only inside one box, erase it from the rest of that box.
          </Trans>
        </p>
        <TechniqueWorkedExample
          board={EXAMPLE_BOARD}
          technique={SolutionTechniqueEnum.BoxLineReduction}
        >
          <Trans>
            In column 1 the digit 5 survives only in r1c1 and r2c1, and both belong to the top-left
            box, so 5 is removed from r3c2.
          </Trans>
        </TechniqueWorkedExample>
      </PageHero>
      <p>
        <Trans>
          Box line reduction happens when a digit can only go in cells of one row or column that all
          belong to the same box, which forces the digit into that box segment and removes it from
          the rest of the box. It is also called claiming, or locked candidates type 2.
        </Trans>
      </p>
      <h2>
        <Trans>Worked example</Trans>
      </h2>
      <p>
        <Trans>
          Column 1 still has three empty cells: r1c1, r2c1 and r5c1. The digit 5 is possible in r1c1
          and r2c1 but not in r5c1, whose row already carries a 5. Both surviving cells sit in the
          top-left box, so that box receives its 5 from column 1.
        </Trans>
      </p>
      <p>
        <Trans>
          The top-left box has one further blank away from column 1, namely r3c2, and it still
          listed 5 among its candidates. That is now impossible and the mark comes off, leaving r3c2
          with 7 and 9. As always with an intersection, no digit is placed; the value of the move is
          the smaller candidate list it leaves behind.
        </Trans>
      </p>
      <h2>
        <Trans>When box line reduction applies</Trans>
      </h2>
      <p>
        <Trans>
          A row and a box overlap in exactly three cells. Box line reduction is the deduction that
          runs through that overlap in the line-to-box direction. Every row must contain the digit
          once. If the only cells on the row that can still take it are inside a single box, then
          the digit is somewhere in that three-cell overlap, and the other six cells of the box
          cannot hold it.
        </Trans>
      </p>
      <p>
        <Trans>
          Compare that with a pointing pair, which runs the other way: there the digit is confined
          to a line inside a box, and the line outside the box is cleared. Both are called locked
          candidates, and it is worth practising them as a pair so the direction of the elimination
          never gets muddled.
        </Trans>
      </p>
      <p>
        <Trans>
          Box line reduction is the harder of the two to see by eye, because you have to notice an
          absence along the rest of a line rather than a cluster inside a box. Solvers who keep full
          pencil marks find it easily; solvers who cross-hatch tend to miss it.
        </Trans>
      </p>
      <h2>
        <Trans>How to spot box line reduction</Trans>
      </h2>
      <HowTo name={t`How to spot a box line reduction in Sudoku`} steps={howToSteps} />
      <h2>
        <Trans>Common mistakes</Trans>
      </h2>
      <ul>
        <li>
          <Trans>
            Running the elimination backwards and clearing the line instead of the box. That is a
            pointing pair, and here it is wrong.
          </Trans>
        </li>
        <li>
          <Trans>
            Missing the pattern because the line still has several blanks. What matters is where the
            digit can go, not how empty the line looks.
          </Trans>
        </li>
        <li>
          <Trans>
            Forgetting that the overlap cells keep the candidate. The deduction never says which of
            them takes the digit.
          </Trans>
        </li>
        <li>
          <Trans>
            Only checking rows. Columns produce box line reductions just as often, and a stuck
            puzzle frequently hides one in a column.
          </Trans>
        </li>
      </ul>
      <h2>
        <Trans>Related techniques</Trans>
      </h2>
      <p>
        <Trans>
          Box line reduction is the converse of{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.PointingPair} /> and{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.PointingTriple} />: those confine a digit
          to a line inside a box, while this confines it to a box along a line. When the grid stalls
          after all three, the next family to try is{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.NakedPair} />.
        </Trans>
      </p>
      <FaqPage heading={<Trans>Box line reduction FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
      <TechniqueNavigation technique={SolutionTechniqueEnum.BoxLineReduction} />
    </main>
  );
};

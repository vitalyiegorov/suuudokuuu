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
import { pointingPairPageMetadata } from "../metadata/pointing-pair-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const EXAMPLE_BOARD =
  "9.3.....2..2.....1..7..2.36..6..3.2...1.4......5....6..3......4.74.8...962.4.7...";

const SOURCES = [
  {
    work: "Locked Candidates Type 1 (Pointing)",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_intersections.php#lc1",
  },
  {
    work: "Intersection Removal",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Intersection_Removal",
  },
];

interface Props {
  readonly locale: LocaleType;
}

export const PointingPairPage = ({ locale }: Props) => {
  activateLocale(locale);
  const { t } = useLingui();

  const howToSteps = [
    {
      name: t`Choose a box that is missing a digit`,
      text: (
        <Trans>
          Work box by box and pick a digit the box still needs. Boxes with three or four blanks give
          the best odds.
        </Trans>
      ),
    },
    {
      name: t`Mark every cell in the box that can hold it`,
      text: (
        <Trans>
          Cross out cells blocked by their row or column. You are looking for exactly two survivors.
        </Trans>
      ),
    },
    {
      name: t`Check whether the two survivors share a line`,
      text: (
        <Trans>
          Both in the same row, or both in the same column, is what makes the pair point. Two cells
          sitting diagonally prove nothing.
        </Trans>
      ),
    },
    {
      name: t`Erase the digit from the rest of that line`,
      text: (
        <Trans>
          Delete the candidate from the six cells of the line that lie outside the box. Check them
          for a naked single, and check whether the erased digit has only one place left in another
          unit.
        </Trans>
      ),
    },
  ];

  const faqEntries = [
    {
      question: <Trans>Is a pointing pair the same as a locked candidate?</Trans>,
      answer: (
        <Trans>
          Yes. “Locked candidate type 1” and “box-line interaction” are the same deduction.
          Suuudokuuu names it Pointing Pair when two cells are involved and Pointing Triple when
          three are.
        </Trans>
      ),
    },
    {
      question: <Trans>Does a pointing pair ever place a digit?</Trans>,
      answer: (
        <Trans>
          Not by itself. It only removes candidates. Those removals frequently turn a nearby cell
          into a naked single or a digit into a hidden single, which is where the placement comes
          from.
        </Trans>
      ),
    },
    {
      question: <Trans>What is the difference from box line reduction?</Trans>,
      answer: (
        <Trans>
          A pointing pair starts in a box and eliminates along a line. Box line reduction starts on
          a line and eliminates inside a box. Same intersection, opposite direction of reasoning.
        </Trans>
      ),
    },
    {
      question: <Trans>Do I need full pencil marks to use it?</Trans>,
      answer: (
        <Trans>
          You need the candidates for one digit in one box, which is easy to work out by
          cross-hatching. Full pencil marks make the pattern obvious but are not required to find
          it.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <TechniquePageHeader metadata={pointingPairPageMetadata} sources={SOURCES} />
        <p className="page-hero__lead">
          <Trans>
            A box holds a digit only in two cells of one line. Erase it elsewhere in that line.
          </Trans>
        </p>
        <TechniqueWorkedExample
          board={EXAMPLE_BOARD}
          technique={SolutionTechniqueEnum.PointingPair}
        >
          <Trans>
            In the bottom-left box the digit 1 survives only in r7c1 and r8c1, both in column 1. The
            solver therefore erases 1 from r3c1.
          </Trans>
        </TechniqueWorkedExample>
      </PageHero>
      <p>
        <Trans>
          A pointing pair occurs when a digit can only go in two cells of a box and both of those
          cells lie on the same row or column, so the digit can be erased from every other cell of
          that line. Many solvers and apps call it locked candidates, or pointing.
        </Trans>
      </p>
      <h2>
        <Trans>Worked example</Trans>
      </h2>
      <p>
        <Trans>
          The bottom-left box has four empty cells: r7c1, r7c3, r8c1 and r9c3. Only r7c1 and r8c1
          can still take a 1, and they sit one above the other in column 1. Whichever of the two
          ends up holding the digit, column 1 gets its 1 from inside that box.
        </Trans>
      </p>
      <p>
        <Trans>
          Column 1 has one other cell that still listed 1 as a candidate, r3c1, and it is now
          impossible. Removing it leaves r3c1 with 4, 5 and 8. Nothing was placed, but the column is
          one step closer to a single, which is exactly what an intersection technique is for.
        </Trans>
      </p>
      <h2>
        <Trans>When a pointing pair applies</Trans>
      </h2>
      <p>
        <Trans>
          A pointing pair is the first technique on this list that never places a digit. It removes
          candidates, and those removals are what make the next single visible. The logic is short:
          every box contains each digit exactly once, so if a digit has only two possible cells left
          in a box and both share a row, the digit is definitely in that row. Anything else on the
          row, outside the box, can therefore lose the candidate.
        </Trans>
      </p>
      <p>
        <Trans>
          The technique is also known as a locked candidate or box-line interaction of type one. The
          direction matters: a pointing pair reasons from the box outward to the line. The reverse
          deduction, from a line inward to a box, is box line reduction and is listed separately.
        </Trans>
      </p>
      <p>
        <Trans>
          Pointing pairs are extremely common in medium puzzles. They usually appear the moment a
          box loses most of its blanks, because the surviving candidates for a digit get squeezed
          into a single band of three cells.
        </Trans>
      </p>
      <h2>
        <Trans>How to spot a pointing pair</Trans>
      </h2>
      <HowTo name={t`How to spot a pointing pair in Sudoku`} steps={howToSteps} />
      <h2>
        <Trans>Common mistakes</Trans>
      </h2>
      <ul>
        <li>
          <Trans>
            Erasing the candidate from the wrong direction, that is from the rest of the box instead
            of the rest of the line.
          </Trans>
        </li>
        <li>
          <Trans>
            Accepting two survivors that are not aligned. If the pair is diagonal inside the box,
            the digit is not locked to any line and there is nothing to remove.
          </Trans>
        </li>
        <li>
          <Trans>
            Forgetting that the two pair cells keep the candidate. A pointing pair says nothing
            about which of the two takes the digit.
          </Trans>
        </li>
        <li>
          <Trans>
            Skipping the follow-up scan. The elimination is only useful if you then look for the
            single it exposed.
          </Trans>
        </li>
      </ul>
      <h2>
        <Trans>Related techniques</Trans>
      </h2>
      <p>
        <Trans>
          The eliminations from a pointing pair routinely expose a fresh{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.HiddenSingle} /> or{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.NakedSingle} />. The same idea with three
          cells is a <TechniqueLink technique={SolutionTechniqueEnum.PointingTriple} />, and the
          same box and line overlap read in the opposite direction is{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.BoxLineReduction} />.
        </Trans>
      </p>
      <FaqPage heading={<Trans>Pointing pair FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
      <TechniqueNavigation technique={SolutionTechniqueEnum.PointingPair} />
    </main>
  );
};

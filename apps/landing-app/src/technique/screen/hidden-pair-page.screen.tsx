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
import { hiddenPairPageMetadata } from "../metadata/hidden-pair-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const EXAMPLE_BOARD =
  ".......43..5....12..3..4.76......3.4..7.152.8..6...7.1..9721485758...129214958637";

const SOURCES = [
  {
    work: "Hidden Pair",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_hidden.php#h2",
  },
  {
    work: "Hidden Candidates",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Hidden_Candidates",
  },
];

interface Props {
  readonly locale: LocaleType;
}

export const HiddenPairPage = ({ locale }: Props) => {
  activateLocale(locale);
  const { t } = useLingui();

  const howToSteps = [
    {
      name: t`List the digits a unit still needs`,
      text: (
        <Trans>
          Work unit by unit. Write down which digits are missing before you look at any individual
          cell.
        </Trans>
      ),
    },
    {
      name: t`Count homes for each missing digit`,
      text: (
        <Trans>
          For every missing digit, note the cells in the unit that can still hold it. Digits with
          exactly two homes are your candidates.
        </Trans>
      ),
    },
    {
      name: t`Match two digits to the same two cells`,
      text: (
        <Trans>
          If two of those digits share the identical pair of homes, you have found a hidden pair.
        </Trans>
      ),
    },
    {
      name: t`Strip the two cells down to the pair`,
      text: (
        <Trans>
          Delete every other candidate from both cells. If the two cells also share a second unit,
          clear the two digits from the rest of that unit as well.
        </Trans>
      ),
    },
  ];

  const faqEntries = [
    {
      question: <Trans>How do I tell a hidden pair from a naked pair?</Trans>,
      answer: (
        <Trans>
          Look at what you counted. If you counted candidates inside two cells, it is naked. If you
          counted cells available to two digits, it is hidden. The eliminations then land in
          opposite places.
        </Trans>
      ),
    },
    {
      question: <Trans>Does a hidden pair place any digits?</Trans>,
      answer: (
        <Trans>
          No. It reduces two cells to two candidates each. The placement comes later, usually from
          the naked pair it creates or from a hidden single elsewhere in the unit.
        </Trans>
      ),
    },
    {
      question: <Trans>Why is a hidden pair harder to see than a naked pair?</Trans>,
      answer: (
        <Trans>
          Because nothing about the two cells looks special. They can be the widest cells in the
          unit. The pattern is only visible once you count homes per digit rather than candidates
          per cell.
        </Trans>
      ),
    },
    {
      question: <Trans>Can a hidden pair span a row and a box?</Trans>,
      answer: (
        <Trans>
          The deduction is made within one unit, but if both cells also share a second unit, the
          naked pair it produces can be applied to that unit too, which can double the payoff.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <TechniquePageHeader metadata={hiddenPairPageMetadata} sources={SOURCES} />
        <p className="page-hero__lead">
          <Trans>
            Two digits fit only the same two cells of a line or box. Erase all others there.
          </Trans>
        </p>
        <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.HiddenPair}>
          <Trans>
            In column 4 the digits 1 and 5 fit only in r1c4 and r3c4. Both cells are stripped down
            to that pair, which the solver reports as five eliminations.
          </Trans>
        </TechniqueWorkedExample>
      </PageHero>
      <p>
        <Trans>
          A hidden pair is two digits that can only go in the same two cells of a row, column or
          box, which reserves both cells for those digits and removes every other candidate from
          them.
        </Trans>
      </p>
      <h2>
        <Trans>Worked example</Trans>
      </h2>
      <p>
        <Trans>
          Column 4 has seven empty cells. Follow the digit 1: it is possible only in r1c4 and r3c4.
          Follow the digit 5: also only r1c4 and r3c4. Two digits, the same two homes, so those two
          cells will take 1 and 5 in some order.
        </Trans>
      </p>
      <p>
        <Trans>
          r1c4 was carrying 1, 2, 5, 6 and 8, and loses the 2, the 6 and the 8. r3c4 was carrying 1,
          2, 5 and 8, and loses the 2 and the 8. Both cells now read 1 and 5. They also share the
          top-middle box, but no other cell there could hold a 1 or a 5, so the pair clears nothing
          more on this board.
        </Trans>
      </p>
      <h2>
        <Trans>When a hidden pair applies</Trans>
      </h2>
      <p>
        <Trans>
          Hidden subsets are read digit-first. Take a unit, pick two digits it still needs, and list
          the cells where each digit is possible. If both lists are the same two cells, the two
          digits will fill those cells between them. Nothing else fits, so every unrelated candidate
          inside the pair comes off.
        </Trans>
      </p>
      <p>
        <Trans>
          The eliminations therefore land inside the pattern rather than around it, which is the
          exact opposite of a naked pair. That is the single most useful thing to remember about
          hidden subsets: naked subsets clean the neighbours, hidden subsets clean themselves.
        </Trans>
      </p>
      <p>
        <Trans>
          Hidden pairs are common on hard puzzles and easy to walk past, because the two cells often
          carry four or five candidates each and look unremarkable. They usually surface right after
          a run of intersection eliminations has thinned a unit out.
        </Trans>
      </p>
      <h2>
        <Trans>How to spot a hidden pair</Trans>
      </h2>
      <HowTo name={t`How to spot a hidden pair in Sudoku`} steps={howToSteps} />
      <h2>
        <Trans>Common mistakes</Trans>
      </h2>
      <ul>
        <li>
          <Trans>
            Eliminating from the wrong cells. A hidden pair removes candidates inside the pair, not
            from its neighbours.
          </Trans>
        </li>
        <li>
          <Trans>
            Requiring the two digits to be the only candidates in the cells. If they were, the
            pattern would already be a naked pair; the hidden version is precisely the case where
            they are buried among others.
          </Trans>
        </li>
        <li>
          <Trans>
            Accepting a digit that has three homes. Both digits must be restricted to exactly the
            same two cells for the deduction to hold.
          </Trans>
        </li>
        <li>
          <Trans>
            Stopping after the strip. The two cells are now a naked pair, and when they share a
            second unit, such as a box, the pair clears both digits there too.
          </Trans>
        </li>
      </ul>
      <h2>
        <Trans>Related techniques</Trans>
      </h2>
      <p>
        <Trans>
          A hidden pair is the digit-side mirror of a{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.NakedPair} />, and it is the two-digit
          step up from a <TechniqueLink technique={SolutionTechniqueEnum.HiddenSingle} />. If three
          digits fit only in the same three cells, that is a{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.HiddenTriple} />.
        </Trans>
      </p>
      <FaqPage heading={<Trans>Hidden pair FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
      <TechniqueNavigation technique={SolutionTechniqueEnum.HiddenPair} />
    </main>
  );
};

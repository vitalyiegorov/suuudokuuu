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
import { nakedPairPageMetadata } from "../metadata/naked-pair-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const EXAMPLE_BOARD =
  ".....1.73.....7.61172.63.484.71856.221...6857586.721.4.2..1478.8.17.942.745628319";

const SOURCES = [
  {
    work: "Naked Pair",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_naked.php#n2",
  },
  {
    work: "Naked Candidates",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Naked_Candidates",
  },
];

interface Props {
  readonly locale: LocaleType;
}

export const NakedPairPage = ({ locale }: Props) => {
  activateLocale(locale);
  const { t } = useLingui();

  const howToSteps = [
    {
      name: t`Fill in candidates for one unit`,
      text: (
        <Trans>
          Choose a row, column or box with four to six blanks and write out the candidates. Naked
          pairs are invisible without marks.
        </Trans>
      ),
    },
    {
      name: t`Look for cells with exactly two candidates`,
      text: (
        <Trans>
          Scan for bi-value cells. A unit needs at least two of them before a pair is possible.
        </Trans>
      ),
    },
    {
      name: t`Match the two candidate sets exactly`,
      text: (
        <Trans>
          The two cells must show the same pair of digits. Overlapping but different pairs, such as
          3, 9 and 3, 8, prove nothing on their own.
        </Trans>
      ),
    },
    {
      name: t`Erase the pair from the rest of the unit`,
      text: (
        <Trans>
          Remove both digits from every other cell in that row, column or box, then look for a naked
          single among the survivors.
        </Trans>
      ),
    },
  ];

  const faqEntries = [
    {
      question: <Trans>Does a naked pair ever solve a cell?</Trans>,
      answer: (
        <Trans>
          Not directly. It is an elimination technique. What it usually produces is a naked single
          or a hidden single somewhere else in the unit, and that is where the placement comes from.
        </Trans>
      ),
    },
    {
      question: <Trans>Can a naked pair clear two units at once?</Trans>,
      answer: (
        <Trans>
          Yes, when both cells sit in the same box as well as the same row or column. Then the
          digits can be removed from the rest of the line and the rest of the box.
        </Trans>
      ),
    },
    {
      question: <Trans>How does a naked pair differ from a hidden pair?</Trans>,
      answer: (
        <Trans>
          A naked pair is found by looking at cells that hold only two digits. A hidden pair is
          found by looking at two digits that fit in only two cells. The naked version removes
          candidates from other cells; the hidden version removes candidates from the pair cells
          themselves.
        </Trans>
      ),
    },
    {
      question: <Trans>Are naked pairs enough to finish a hard puzzle?</Trans>,
      answer: (
        <Trans>
          Rarely on their own, but they are usually the move that restarts a stalled solve. Harder
          grids also need triples, quads and eventually the fish and chain patterns.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <TechniquePageHeader metadata={nakedPairPageMetadata} sources={SOURCES} />
        <p className="page-hero__lead">
          <Trans>
            Two cells of a line or box hold only two digits. Erase those from the rest of it.
          </Trans>
        </p>
        <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.NakedPair}>
          <Trans>
            r5c3 and r7c3 both carry exactly 3 and 9. Column 3 therefore loses those candidates
            elsewhere, which the solver reports as three eliminations.
          </Trans>
        </TechniqueWorkedExample>
      </PageHero>
      <p>
        <Trans>
          A naked pair is two cells in the same row, column or box that both hold exactly the same
          two candidates, which reserves those two digits for those two cells and removes them from
          every other cell of the unit.
        </Trans>
      </p>
      <h2>
        <Trans>Worked example</Trans>
      </h2>
      <p>
        <Trans>
          Column 3 has four empty cells. Two of them, r5c3 and r7c3, are down to the candidates 3
          and 9 with nothing else. One will take 3 and the other 9, so both digits are consumed
          inside the pair.
        </Trans>
      </p>
      <p>
        <Trans>
          The other two cells in the column must let them go. r1c3 held 4, 8 and 9, and loses the 9.
          r2c3 held 3, 4, 8 and 9, and loses both the 3 and the 9. Both cells are now down to 4 and
          8, which is itself a second naked pair and shows how quickly subsets can cascade through a
          unit.
        </Trans>
      </p>
      <h2>
        <Trans>When a naked pair applies</Trans>
      </h2>
      <p>
        <Trans>
          The argument is a counting argument. Two cells that can only hold the digits a and b will
          between them consume both a and b. The unit contains each digit once, so a and b are now
          spoken for and any other cell sharing that unit must give them up.
        </Trans>
      </p>
      <p>
        <Trans>
          Two conditions have to hold exactly. Both cells must show the same two candidates, and
          neither may show a third. A cell with candidates 3, 9 pairs with another 3, 9 cell; it
          does not pair with a 3, 8, 9 cell. If you relax that rule you will make eliminations the
          puzzle does not support.
        </Trans>
      </p>
      <p>
        <Trans>
          Naked pairs are the entry point to subset thinking and the first technique on this list
          that genuinely requires pencil marks. They are also the most common way out of a stall
          once singles and intersections have been exhausted.
        </Trans>
      </p>
      <h2>
        <Trans>How to spot a naked pair</Trans>
      </h2>
      <HowTo name={t`How to spot a naked pair in Sudoku`} steps={howToSteps} />
      <h2>
        <Trans>Common mistakes</Trans>
      </h2>
      <ul>
        <li>
          <Trans>
            Pairing two cells that share only one candidate. Both digits must match for the counting
            argument to work.
          </Trans>
        </li>
        <li>
          <Trans>
            Erasing the candidates from the pair cells themselves. The pair keeps both digits;
            everyone else gives them up.
          </Trans>
        </li>
        <li>
          <Trans>
            Applying the pair across two units at once. A pair in a row only clears that row, unless
            both cells also share a box, in which case the box can be cleared too.
          </Trans>
        </li>
        <li>
          <Trans>
            Working from pencil marks that were never updated after the last placement, which
            invents pairs that do not exist.
          </Trans>
        </li>
      </ul>
      <h2>
        <Trans>Related techniques</Trans>
      </h2>
      <p>
        <Trans>
          A naked pair grows into a <TechniqueLink technique={SolutionTechniqueEnum.NakedTriple} />{" "}
          and a <TechniqueLink technique={SolutionTechniqueEnum.NakedQuad} />, and its complement
          inside the same unit is the <TechniqueLink technique={SolutionTechniqueEnum.HiddenPair} />
          . If you only need a single placement rather than an elimination, a{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.HiddenSingle} /> is cheaper to check.
        </Trans>
      </p>
      <FaqPage heading={<Trans>Naked pair FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
      <TechniqueNavigation technique={SolutionTechniqueEnum.NakedPair} />
    </main>
  );
};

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
import { xWingPageMetadata } from "../metadata/x-wing-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const EXAMPLE_BOARD =
  "953168742862734..1417..28367.6..3.2...1.4...7..5.7..6..38....74.7438...96294.7...";

const SOURCES = [
  {
    work: "Basic Fish: X-Wing",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_fishb.php#bf2",
  },
  {
    work: "X-Wing Strategy",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/X_Wing_Strategy",
  },
];

interface Props {
  readonly locale: LocaleType;
}

export const XWingPage = ({ locale }: Props) => {
  activateLocale(locale);
  const { t } = useLingui();

  const howToSteps = [
    {
      name: t`Pick a digit and scan the rows`,
      text: (
        <Trans>
          For one digit at a time, note every row where it has exactly two remaining candidate
          cells. Rows with three or more candidates for that digit are not useful here.
        </Trans>
      ),
    },
    {
      name: t`Compare the columns those cells sit in`,
      text: (
        <Trans>
          Take any two such rows and check whether their candidate cells share the same two columns.
          If they do, the four cells form a rectangle.
        </Trans>
      ),
    },
    {
      name: t`Confirm the rectangle is exact`,
      text: (
        <Trans>
          Both rows must be limited to precisely those two columns for the digit. A stray third
          candidate cell in either row breaks the pattern completely.
        </Trans>
      ),
    },
    {
      name: t`Erase the digit from the rest of both columns`,
      text: (
        <Trans>
          Remove the digit from every other cell in the two columns, outside the two base rows, then
          repeat the search on the column axis.
        </Trans>
      ),
    },
  ];

  const faqEntries = [
    {
      question: <Trans>Does an X-Wing place a digit directly?</Trans>,
      answer: (
        <Trans>
          No. It only proves that a digit cannot appear in certain cells. Like the subset techniques
          before it, it usually exposes a single or another elimination on the next pass rather than
          filling a cell itself.
        </Trans>
      ),
    },
    {
      question: <Trans>Why is it called an X-Wing?</Trans>,
      answer: (
        <Trans>
          The four candidate cells sit at the corners of a rectangle, and tracing the two diagonals
          across it sketches an X shape over the grid. The name describes the pattern, not the
          underlying logic.
        </Trans>
      ),
    },
    {
      question: <Trans>What is the difference between a row-based and column-based X-Wing?</Trans>,
      answer: (
        <Trans>
          They are the same rectangle read from two directions: a row-based X-Wing eliminates along
          its two cover columns, and a column-based X-Wing eliminates along its two cover rows.
        </Trans>
      ),
    },
    {
      question: <Trans>How does an X-Wing relate to a Swordfish?</Trans>,
      answer: (
        <Trans>
          A Swordfish is the same reasoning extended from two lines to three. Both are fish
          patterns; the X-Wing is the smallest member of the family, and the size keeps growing
          until the pattern stops being practical to spot by eye.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <TechniquePageHeader metadata={xWingPageMetadata} sources={SOURCES} />
        <p className="page-hero__lead">
          <Trans>
            In two rows, a digit fits only the same two columns. Erase it elsewhere in those
            columns.
          </Trans>
        </p>
        <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.XWing}>
          <Trans>
            The digit 2 is confined to columns 1 and 4 in rows 5 and 6. That rectangle removes 2
            from every other cell in columns 1 and 4, which the solver reports as an elimination at
            r7c4.
          </Trans>
        </TechniqueWorkedExample>
      </PageHero>
      <p>
        <Trans>
          An X-Wing is a fish pattern where a digit is confined to the same two lines — the same two
          columns across two rows, or the same two rows across two columns — which lets that digit
          be erased from every other cell along those two lines.
        </Trans>
      </p>
      <h2>
        <Trans>Worked example</Trans>
      </h2>
      <p>
        <Trans>
          Look at rows 5 and 6. In row 5, the only cells that can still hold 2 are r5c1 and r5c4. In
          row 6, the only cells that can still hold 2 are r6c1 and r6c4. Both rows restrict the
          digit to exactly the same pair of columns, 1 and 4, so the four corner cells r5c1, r5c4,
          r6c1 and r6c4 form an X-Wing on 2.
        </Trans>
      </p>
      <p>
        <Trans>
          One of those two rows must place 2 in column 1, and the other must place it in column 4 —
          there is no third option, because nowhere else in either row can 2 go. That means column 1
          and column 4 each get their 2 from row 5 or row 6, which is enough to rule the digit out
          everywhere else in both columns. r7c4 carried 2, 5, 6 and 9 before the deduction; the
          X-Wing removes the 2 and leaves 5, 6 and 9 behind. No other cell in columns 1 or 4 outside
          rows 5 and 6 still had 2 as a candidate on this board, so r7c4 is the pattern’s only
          elimination here.
        </Trans>
      </p>
      <h2>
        <Trans>When an X-Wing applies</Trans>
      </h2>
      <p>
        <Trans>
          Subsets reason inside a single unit. Fish patterns are the first techniques on this list
          that reason across two units of the same kind at once — two rows, or two columns. An
          X-Wing needs a digit that, in two separate rows, can only go in exactly two cells each. If
          those four cells line up in exactly two columns, the digit is trapped in a rectangle:
          whichever row eventually takes it in one column, the other row must take it in the other
          column. Either way, no cell outside those two rows can hold the digit in either of those
          two columns, so every other candidate for it in those columns is impossible.
        </Trans>
      </p>
      <p>
        <Trans>
          The same logic runs sideways: two columns with exactly two candidate cells each, aligned
          on the same two rows, trap the digit just as tightly and let it be erased from the rest of
          those two rows instead. X-Wings are the smallest fish, sized at two lines by two lines;
          Swordfish and Jellyfish, later on this list, stretch the same idea to three and four
          lines.
        </Trans>
      </p>
      <h2>
        <Trans>How to spot an X-Wing</Trans>
      </h2>
      <HowTo name={t`How to spot an X-Wing in Sudoku`} steps={howToSteps} />
      <h2>
        <Trans>Common mistakes</Trans>
      </h2>
      <ul>
        <li>
          <Trans>
            Eliminating the digit from cells inside the two base rows. The rows are exactly where
            the digit is still allowed; the eliminations only apply to the two columns outside them.
          </Trans>
        </li>
        <li>
          <Trans>
            Accepting a row with three candidate cells for the digit as one side of the rectangle. A
            basic X-Wing needs precisely two candidate cells in each base row.
          </Trans>
        </li>
        <li>
          <Trans>
            Mixing up rows and columns mid-search. A row-based X-Wing eliminates along columns; a
            column-based X-Wing eliminates along rows. Keep the base and cover lines straight.
          </Trans>
        </li>
        <li>
          <Trans>
            Giving up because the grid looks crowded. X-Wings hide in wide candidate lists just as
            easily as in narrow ones — what matters is the digit’s own count per row or column, not
            how full the cells look.
          </Trans>
        </li>
      </ul>
      <h2>
        <Trans>Related techniques</Trans>
      </h2>
      <p>
        <Trans>
          An X-Wing is the two-line fish; adding a third line gives a{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.Swordfish} /> and a fourth a{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.Jellyfish} />. When one base row has an
          extra candidate, the pattern turns into a{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.FinnedXWing} />, or a{" "}
          <TechniqueLink technique={SolutionTechniqueEnum.SashimiXWing} /> when the fin stands in
          for a missing corner.
        </Trans>
      </p>
      <FaqPage heading={<Trans>X-Wing FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
      <TechniqueNavigation technique={SolutionTechniqueEnum.XWing} />
    </main>
  );
};

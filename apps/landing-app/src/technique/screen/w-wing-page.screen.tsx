import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { HowTo } from "../../seo/component/how-to.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { TechniqueLink } from "../component/technique-link.component.tsx";
import { TechniqueNavigation } from "../component/technique-navigation.component.tsx";
import { TechniquePageHeader } from "../component/technique-page-header.component.tsx";
import { TechniqueWorkedExample } from "../component/technique-worked-example.component.tsx";
import { wWingPageMetadata } from "../metadata/w-wing-page.metadata.ts";

const EXAMPLE_BOARD =
  "953168742862734951417..28367.6..3.252816453973.527..68.38.2.674.7438.2.96294.7..3";

const HOW_TO_STEPS = [
  {
    name: "Find two matching bivalue cells",
    text: "Look for two cells, anywhere on the board, that carry exactly the same two candidates and do not already see each other.",
  },
  {
    name: "Find a strong link on one of the two digits",
    text: "Check whether a row, column or box confines one of the two candidates to exactly two cells, with one end reaching each of the two starting cells.",
  },
  {
    name: "Confirm the link ties the two cells together",
    text: "One end of the strong link must see the first bivalue cell and the other end the second. Then the two cells can never both hold the linked digit.",
  },
  {
    name: "Erase the other digit from shared peers",
    text: "Remove the non-linked digit from any cell that sees both of the original bivalue cells.",
  },
];

const FAQ_ENTRIES = [
  {
    question: "What is a strong link?",
    answer:
      "A strong link on a digit is a unit — a row, column or box — where that digit has exactly two remaining candidate cells. If one of the two cells is not the digit, the other one must be.",
  },
  {
    question: "Do the two W-Wing cells need to be in the same row, column or box?",
    answer:
      "No. They can be anywhere on the board. What ties them together is the strong link elsewhere, not any direct relationship between the two cells themselves.",
  },
  {
    question: "How is a W-Wing different from an XY-Wing?",
    answer:
      "An XY-Wing uses a shared pivot cell with two of the three values in play. A W-Wing has no pivot at all; instead, two identical bivalue cells are tied together by a strong link somewhere else on the board.",
  },
  {
    question: "Is a W-Wing a kind of chain?",
    answer:
      "It is a short, two-step version of the same alternating strong-and-weak-link reasoning that the chain techniques later in this list use on a larger scale.",
  },
];

const SOURCES = [
  {
    work: "Wings: W-Wing",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_wings.php#w",
  },
  {
    work: "W-Wing Strategy",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/W_Wing_Strategy",
  },
];

export const WWingPage = () => (
  <main>
    <PageHero>
      <TechniquePageHeader metadata={wWingPageMetadata} sources={SOURCES} />
      <p className="page-hero__lead">
        Two equal pairs joined by a strong link. Erase the other digit from cells that see both.
      </p>
      <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.WWing}>
        r8c1 and r9c5 both hold 1 and 5, tied together by a strong link on 5. Because r8c6 sees both
        cells, the solver eliminates the shared value 1 there.
      </TechniqueWorkedExample>
    </PageHero>
    <p>
      A W-Wing links two cells that hold the same pair of candidates through a strong link on one of
      those digits elsewhere on the board, which lets the other digit be erased from every cell both
      starting cells see.
    </p>
    <h2>Worked example</h2>
    <p>
      r8c1 and r9c5 both carry exactly 1 and 5. A strong link on 5 connects them: row 7 has a 5 only
      in r7c1, which sees r8c1, and r7c4, which sees r9c5. So they can never both hold 5: if one of
      them holds 5, the other is left holding 1. At least one of the two is always 1.
    </p>
    <p>
      r8c6 sits in row 8 with r8c1 and in the same box as r9c5, so it sees both W-Wing cells. It was
      carrying 1 and 6 before the deduction. Since at least one of r8c1 and r9c5 holds 1, r8c6
      cannot hold 1 as well, and the solver removes it, leaving 6 behind as a naked single.
    </p>
    <h2>When a W-Wing applies</h2>
    <p>
      A W-Wing starts from two cells that do not see each other and that both carry exactly the same
      two candidates, X and Y. On their own they prove nothing: both could be X, and both could be
      Y. A strong link on X rules out the first case, so at least one of them holds Y.
    </p>
    <p>
      The strong link is what makes the connection provable. Somewhere on the board, a unit — a row,
      column or box — has X confined to exactly two cells. One of them sees the first W-Wing cell,
      the other sees the second. One of these two linked cells holds X, so the W-Wing cell that sees
      it cannot be X and has to be Y.
    </p>
    <p>
      So any cell that sees both W-Wing cells cannot hold Y, since at least one of the two always
      does.
    </p>
    <h2>How to spot a W-Wing</h2>
    <HowTo name="How to spot a W-Wing in Sudoku" steps={HOW_TO_STEPS} />
    <h2>Common mistakes</h2>
    <ul>
      <li>
        Using two bivalue cells that already see each other. A W-Wing’s value comes from tying
        together two cells that are not already peers.
      </li>
      <li>
        Treating any shared candidate as a strong link. The link must confine one digit to exactly
        two cells in some unit, not just have the digit present in both.
      </li>
      <li>
        Eliminating the linked digit instead of the other one. The strong-link digit stays in play
        at both ends; it is the remaining digit that gets erased from shared peers.
      </li>
      <li>
        Forgetting to check both digits as the possible link. A pair might only work as a W-Wing
        through one of its two candidates, not the other.
      </li>
    </ul>
    <h2>Related techniques</h2>
    <p>
      A W-Wing pairs two bivalue cells with a strong link, so it is close kin to the{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.XYWing} /> and the{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.XYChain} />. The strong link is the same kind
      of link a <TechniqueLink technique={SolutionTechniqueEnum.SimpleColoring} /> chain is built
      on.
    </p>
    <FaqPage heading="W-Wing FAQ" entries={FAQ_ENTRIES} />
    <Sources entries={SOURCES} />
    <TechniqueNavigation technique={SolutionTechniqueEnum.WWing} />
  </main>
);

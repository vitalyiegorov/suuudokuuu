import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { HowTo } from "../../seo/component/how-to.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { TechniqueLink } from "../component/technique-link.component.tsx";
import { TechniqueNavigation } from "../component/technique-navigation.component.tsx";
import { TechniquePageHeader } from "../component/technique-page-header.component.tsx";
import { TechniqueWorkedExample } from "../component/technique-worked-example.component.tsx";
import { simpleColoringPageMetadata } from "../metadata/simple-coloring-page.metadata.ts";

const EXAMPLE_BOARD =
  "953168742862734..1417..28367.6..3.252.164...73.527..68.38.2.674.7438.2.96294.7...";

const HOW_TO_STEPS = [
  {
    name: "Pick a digit and map its strong links",
    text: "For one digit, find every unit where it has exactly two candidate cells, and note both cells of each such strong link.",
  },
  {
    name: "Color the connected network",
    text: "Starting from any cell, alternate two colors across every strong link that connects to it, following the network as far as it reaches.",
  },
  {
    name: "Look for a color wrap",
    text: "Check whether two cells of the same color see each other. If so, every cell of that color can be cleared.",
  },
  {
    name: "Look for a color trap",
    text: "Check whether any cell outside the network sees one cell of each color. If so, that cell can have the digit erased.",
  },
];

const FAQ_ENTRIES = [
  {
    question: "What if two cells of the same color share a row, column or box?",
    answer:
      "Then that color is false, because a digit fits only once in a row, column or box. This is the color wrap: erase the digit from every cell of that color. Every cell of the other color holds it.",
  },
  {
    question: "Can a coloring network cover the whole board?",
    answer:
      "In principle yes, if every strong link on the digit connects into one network. In practice most boards split into several smaller, separate networks for the same digit.",
  },
  {
    question: "How does simple coloring relate to an X-Chain?",
    answer:
      "Both work on a single digit’s strong links. An X-Chain also allows weak links between strong ones, which lets it find a path between two specific cells that pure coloring, using only strong links, cannot reach.",
  },
  {
    question: "Does simple coloring ever place a digit directly?",
    answer:
      "The rules only erase candidates, though a color wrap or trap can strip a cell down to its last remaining candidate and expose a single on the next pass.",
  },
];

const SOURCES = [
  {
    work: "Coloring: Simple Colors",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_col.php#sc",
  },
  {
    work: "Simple Colouring",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Simple_Colouring",
  },
];

export const SimpleColoringPage = () => (
  <main>
    <PageHero>
      <TechniquePageHeader metadata={simpleColoringPageMetadata} sources={SOURCES} />
      <p className="page-hero__lead">
        Color a chain on one digit in two colors. A cell that sees both cannot hold the digit.
      </p>
      <TechniqueWorkedExample
        board={EXAMPLE_BOARD}
        technique={SolutionTechniqueEnum.SimpleColoring}
      >
        The digit 1 colors r9c5 and r4c7 one color, r4c5 and r6c7 the other, through strong links on
        row 4, row 6, column 5 and a box. Because r9c7 sees both colors, the solver eliminates 1
        there.
      </TechniqueWorkedExample>
    </PageHero>
    <p>
      Simple coloring assigns two alternating colors to a chain of strong links on one digit, then
      erases any candidate for that digit that can see cells of both colors at once. It is also
      known as singles chains or single-digit coloring.
    </p>
    <h2>Worked example</h2>
    <p>
      r4c5 and r9c5 are the only candidates for 1 in column 5, a strong link. r4c5 and r4c7 are the
      only candidates for 1 in row 4, another strong link. r4c7 and r6c7 are the only candidates for
      1 in their shared box, a third strong link. r6c6 and r6c7 are the only candidates for 1 in row
      6, a fourth strong link. Coloring from r4c5 outward: r4c5 is color A, which makes r9c5 color B
      through column 5 and r4c7 color B through row 4. r4c7 being B makes r6c7 color A through the
      box link, and r6c7 being A makes r6c6 color B through row 6.
    </p>
    <p>
      r9c7 was carrying 1, 3 and 5 before the deduction. It sees r6c7, color A, through column 7,
      and it sees r9c5, color B, through row 9. Whichever color turns out to hold the actual 1, r9c7
      sees a cell of that color, so it cannot hold 1 itself. The solver removes it and leaves 3 and
      5 behind.
    </p>
    <h2>When simple coloring applies</h2>
    <p>
      Simple coloring builds the same kind of network an X-Chain does, but uses only strong links —
      no weak links — and tracks the whole connected network at once instead of a single path
      between two endpoints. Starting from any cell in the network, alternate two colors along every
      strong link: if a cell is one color, the cell it is strongly linked to must be the other,
      because a strong link means one of the two must hold the digit whenever the other does not.
    </p>
    <p>
      Once every reachable cell in the network is colored, two elimination rules apply. If two cells
      of the same color see each other, that color is impossible everywhere — a color wrap — and
      every cell of that color is cleared at once. A cell outside the network that sees one cell of
      each color cannot hold the digit either, because whichever color turns out to be correct, that
      cell sees a cell holding the digit — a color trap, and the more common case in practice.
    </p>
    <p>
      Because coloring only follows strong links, it misses patterns that need a weak link somewhere
      in the middle, which is exactly what X-Chains and the more general AIC add on top of it.
    </p>
    <h2>How to spot simple coloring</h2>
    <HowTo name="How to spot simple coloring in Sudoku" steps={HOW_TO_STEPS} />
    <h2>Common mistakes</h2>
    <ul>
      <li>
        Coloring across a weak link. Simple coloring only follows strong links; a unit with three or
        more candidate cells for the digit does not extend the network.
      </li>

      <li>
        Mixing up the wrap and trap rules. A wrap clears an entire color because two same-colored
        cells contradict each other; a trap clears one outside cell because it sees both colors.
      </li>
      <li>
        Stopping at the first strong link found. The network can spread through many cells before a
        trap or wrap becomes visible.
      </li>
    </ul>
    <h2>Related techniques</h2>
    <p>
      Simple coloring is a visual way to read an{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.XChain} />: the two colors are the two
      parities of its strong links. If coloring stalls, the{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.XWing} /> and the more general{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.AIC} /> reach conclusions it cannot.
    </p>
    <FaqPage heading="Simple coloring FAQ" entries={FAQ_ENTRIES} />
    <Sources entries={SOURCES} />
    <TechniqueNavigation technique={SolutionTechniqueEnum.SimpleColoring} />
  </main>
);

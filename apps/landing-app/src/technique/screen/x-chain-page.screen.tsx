import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { HowTo } from "../../seo/component/how-to.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { TechniqueLink } from "../component/technique-link.component.tsx";
import { TechniqueNavigation } from "../component/technique-navigation.component.tsx";
import { TechniquePageHeader } from "../component/technique-page-header.component.tsx";
import { TechniqueWorkedExample } from "../component/technique-worked-example.component.tsx";
import { xChainPageMetadata } from "../metadata/x-chain-page.metadata.ts";

const EXAMPLE_BOARD =
  "19.7...4.52.184.9.7849.6...85237946194.6..2.363.24.95.2695....431846.5.947589..3.";

const HOW_TO_STEPS = [
  {
    name: "Pick a digit and map its strong links",
    text: "For one digit, find every unit where it has exactly two candidate cells. Each such unit is a strong link between those two cells.",
  },
  {
    name: "Connect strong links with weak links",
    text: "Join strong links end to end through weak links — cells that merely share a unit and both carry the digit — building a path that alternates strong, weak, strong, weak.",
  },
  {
    name: "Confirm both ends are strong",
    text: "A valid elimination chain must begin and end on a strong link, so at least one endpoint is guaranteed to hold the digit.",
  },
  {
    name: "Erase the digit from shared peers of both ends",
    text: "Remove the digit from any cell, outside the chain itself, that sees both endpoints.",
  },
];

const FAQ_ENTRIES = [
  {
    question: "What is the difference between a strong link and a weak link?",
    answer:
      "A strong link means a unit has the digit in only two cells, so ruling out one forces the other. A weak link only means two cells share a unit and both carry the digit as a candidate, without either being forced.",
  },
  {
    question: "Can an X-Chain use more than one kind of unit?",
    answer:
      "Yes. Each link in the chain can come from a row, a column or a box, as long as the link genuinely confines the digit the way a strong or weak link requires.",
  },
  {
    question: "How is an X-Chain different from a Simple Coloring chain?",
    answer:
      "Simple Coloring only uses strong links, colored in two alternating groups. An X-Chain can also use weak links between strong ones, which lets it reach patterns that pure coloring cannot.",
  },
  {
    question: "Why do chains matter for puzzle difficulty?",
    answer:
      "Chains can be arbitrarily long, so they cover deductions that no fixed-size pattern like a fish or a wing can reach. That open-ended reach is why they mark the boundary of the hardest solvable puzzles.",
  },
];

const SOURCES = [
  {
    work: "Chains and Loops: X-Chain",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_chains.php#x",
  },
  {
    work: "X-Chain",
    publisher: "Sudopedia",
    url: "http://sudopedia.enjoysudoku.com/X-Chain.html",
  },
];

export const XChainPage = () => (
  <main>
    <PageHero>
      <TechniquePageHeader metadata={xChainPageMetadata} sources={SOURCES} />
      <p className="page-hero__lead">
        A chain of links on one digit. A cell that sees both ends cannot hold that digit.
      </p>
      <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.XChain}>
        The digit 2 chains from r1c5 through r3c5, r3c8, r8c8 and r8c6 to r9c6. One of the two ends
        is 2, and r1c6 sees both, so the solver erases 2 from r1c6.
      </TechniqueWorkedExample>
    </PageHero>
    <p>
      An X-Chain follows one digit through a sequence of alternating strong and weak links, cell to
      cell, until both ends of the chain reach a cell that can see them both, which lets that
      candidate be erased there.
    </p>
    <h2>Worked example</h2>
    <p>
      The chain on 2 runs r1c5 → r3c5 → r3c8 → r8c8 → r8c6 → r9c6. The links are strong and weak in
      turn. Column 5 has a 2 only in r1c5 and r3c5, a strong link. r3c5 and r3c8 share row 3, a weak
      link. Column 8 has a 2 only in r3c8 and r8c8, strong again. r8c8 and r8c6 share row 8, weak.
      The bottom-middle box has a 2 only in r8c6 and r9c6, the last strong link.
    </p>
    <p>
      Suppose r1c5 is not 2. Then r3c5 is 2, r3c8 is not, r8c8 is, r8c6 is not, and r9c6 is. So at
      least one end of the chain is always 2. r1c6 shares the top-middle box with r1c5 and column 6
      with r9c6, so it sees both ends. It held 2, 3 and 5, and the solver erases the 2.
    </p>
    <h2>When an X-Chain applies</h2>
    <p>
      Every earlier technique on this list reasons about one or two units at a time. An X-Chain
      reasons about a single digit across an arbitrary number of units, strung together into a path.
      A strong link connects two cells when a unit — a row, column or box — has the digit in only
      those two cells: if one is not the digit, the other must be. A weak link connects two cells
      that merely share a unit and both carry the digit as a candidate, without either being forced.
    </p>
    <p>
      A chain alternates strong, weak, strong, weak, and so on, starting and ending on a strong
      link. That alternation guarantees that the chain’s two endpoints cannot both be free of the
      digit at once: following the links forward from one end forces a value onto the other. The
      practical result is that at least one of the two endpoints holds the digit, even though it is
      not known which one. Any cell — other than the chain’s own cells — that sees both endpoints
      cannot hold the digit, because whichever endpoint turns out true, that cell is a peer of it.
    </p>
    <p>
      Chains are also where a puzzle’s difficulty climbs. On the widely used Sudoku Explainer scale
      an X-Chain starts at 6.6, while no single, subset, fish or wing rates above 5.4.
    </p>
    <h2>How to spot an X-Chain</h2>
    <HowTo name="How to spot an X-Chain in Sudoku" steps={HOW_TO_STEPS} />
    <h2>Common mistakes</h2>
    <ul>
      <li>
        Ending a chain on a weak link. Without a strong link at both ends, the alternation does not
        guarantee either endpoint holds the digit.
      </li>
      <li>
        Treating any two cells that share a unit as a weak link regardless of candidate count. A
        weak link still requires both cells to carry the digit as a candidate.
      </li>
      <li>
        Eliminating the digit from a cell inside the chain. The chain’s own cells are exactly where
        the digit is still being debated; eliminations only apply outside it.
      </li>
      <li>
        Giving up after checking only short chains. Longer chains are harder to trace by hand but
        follow the exact same strong-weak alternation rule.
      </li>
    </ul>
    <h2>Related techniques</h2>
    <p>
      An X-Chain follows one digit through alternating strong and weak links;{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.SimpleColoring} /> is the same idea with
      colors instead of arrows, and a four-link loop collapses into an{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.XWing} />. When the chain needs several
      digits, move on to the <TechniqueLink technique={SolutionTechniqueEnum.XYChain} /> or the
      general <TechniqueLink technique={SolutionTechniqueEnum.AIC} />.
    </p>
    <FaqPage heading="X-Chain FAQ" entries={FAQ_ENTRIES} />
    <Sources entries={SOURCES} />
    <TechniqueNavigation technique={SolutionTechniqueEnum.XChain} />
  </main>
);

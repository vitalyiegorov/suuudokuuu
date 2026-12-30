import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import Link from "next/link";

import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { HowTo } from "../../seo/component/how-to.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { TechniqueLink } from "../component/technique-link.component.tsx";
import { TechniqueNavigation } from "../component/technique-navigation.component.tsx";
import { TechniquePageHeader } from "../component/technique-page-header.component.tsx";
import { TechniqueWorkedExample } from "../component/technique-worked-example.component.tsx";
import { aicPageMetadata } from "../metadata/aic-page.metadata.ts";
import { uniqueRectanglePageMetadata } from "../metadata/unique-rectangle-page.metadata.ts";

const EXAMPLE_BOARD =
  "...6295.35.2.7316996351.2.72589413763147869257963528146.913.452.3.26.798.2..9.631";

const HOW_TO_STEPS = [
  {
    name: "List strong and weak links freely",
    text: "For any digit and any cell, note bivalue cell links and unit strong links the same way as for simpler chains, without restricting to one digit.",
  },
  {
    name: "Alternate strong and weak links across digits",
    text: "Build a path where the link type alternates, allowing the active digit to change from one link to the next as the chain moves through a cell.",
  },
  {
    name: "Look at the two ends",
    text: "Start and end the chain on a strong link. Then at least one of the two ends is true.",
  },
  {
    name: "Erase what clashes with both ends",
    text: "If both ends hold the same digit, erase it from every cell that sees both. If they hold different digits in two cells that see each other, each cell loses the digit of the other end.",
  },
];

const FAQ_ENTRIES = [
  {
    question: "Is an X-Chain a special case of an AIC?",
    answer:
      "Yes. An X-Chain is an AIC restricted to unit links on a single digit, with no cell links switching the active digit along the way.",
  },
  {
    question: "Is simple coloring a special case of an AIC too?",
    answer:
      "Yes. Coloring is an AIC restricted to strong links only, which is why an AIC can find eliminations a coloring network on its own would miss.",
  },
  {
    question: "Why does the worked example eliminate a candidate from a cell inside the chain?",
    answer:
      "Because the two ends hold different digits and see each other. One end says r9c1 is 4 and the other says r1c1 is 1. Whichever is true, r1c1 cannot be 4.",
  },
  {
    question: "Is an AIC the hardest technique on this list?",
    answer: (
      <>
        It is the most general pattern technique. Because it subsumes the fish, wing, and simpler
        chain patterns, an AIC search can find eliminations that no single one of the earlier named
        techniques can reach on its own. After it come the uniqueness techniques, starting with the{" "}
        <Link href={uniqueRectanglePageMetadata.path}>Unique Rectangle</Link>, and the forcing
        chains.
      </>
    ),
  },
];

const SOURCES = [
  {
    work: "Alternating Inference Chains",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Alternating_Inference_Chains",
  },
  {
    work: "Alternating Inference Chain",
    publisher: "Sudopedia",
    url: "http://sudopedia.enjoysudoku.com/Alternating_Inference_Chain.html",
  },
];

export const AicPage = () => (
  <main>
    <PageHero>
      <TechniquePageHeader metadata={aicPageMetadata} sources={SOURCES} />
      <p className="page-hero__lead">
        Strong and weak links joined into a chain. Erase what both of its ends rule out.
      </p>
      <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.AIC}>
        Either r9c1 is 4, or r8c1 is 4 and pushes the 1 of column 1 into r1c1. In both cases r1c1
        cannot be 4, so the solver erases 4 from r1c1.
      </TechniqueWorkedExample>
    </PageHero>
    <p>
      An Alternating Inference Chain, or AIC, follows a path of alternating strong and weak links
      across candidates and cells, generalising X-Chains, XY-Chains and simple coloring into one
      technique that is not limited to a single digit or to bivalue cells.
    </p>
    <h2>Worked example</h2>
    <p>
      The chain starts at the 4 in r9c1. In the bottom-left box only r8c1 and r9c1 can hold a 4, so
      if r9c1 is not 4, r8c1 is. That is the first strong link. r8c1 cannot be 4 and 1 at once,
      which is the weak link, and it is where the chain switches from 4 to 1. Column 1 has a 1 only
      in r1c1 and r8c1, so if r8c1 is not 1, r1c1 is. That is the second strong link.
    </p>
    <p>
      Read from end to end, the chain says: r9c1 is 4, or r1c1 is 1, or both. If r9c1 is 4, r1c1
      cannot be 4, because they share column 1. If r1c1 is 1, it is not 4 either. So the solver
      erases 4 from r1c1 and leaves 1 and 8.
    </p>
    <h2>When an AIC applies</h2>
    <p>
      Every chain technique earlier on this list is a restricted case of an AIC. An X-Chain sticks
      to one digit. An XY-Chain sticks to bivalue cells. Simple coloring sticks to strong links
      only. An AIC drops all three restrictions: a link can be a strong or weak link between two
      candidates of the same cell, or between two cells that share a unit and a digit, and
      consecutive links can switch digits entirely as long as the chain keeps alternating strong and
      weak.
    </p>
    <p>
      Two link types feed an AIC. A cell link connects two different candidates in the same cell —
      always at least weak, since a cell holds only one value, and strong as well when the cell is
      bivalue. A unit link connects the same candidate in two cells that share a row, column or box
      — weak if both cells merely allow the digit, strong if the unit has no other cell that can
      hold it.
    </p>
    <p>
      A chain that starts and ends on a strong link proves that at least one of its two ends is
      true. If both ends hold the same digit, every cell that sees both ends loses that digit, just
      as in an X-Chain or XY-Chain. If the ends hold different digits in two cells that see each
      other, each of the two cells loses the digit of the other end, as r1c1 does in the example
      above.
    </p>
    <h2>How to spot an AIC</h2>
    <HowTo name="How to spot an AIC in Sudoku" steps={HOW_TO_STEPS} />
    <h2>Common mistakes</h2>
    <ul>
      <li>
        Breaking the strong-weak alternation. Two weak links in a row prove nothing. A strong link
        may stand in for a weak one, but never the other way round.
      </li>
      <li>
        Forgetting that a cell link is only strong when the cell is bivalue. A three-candidate cell
        only gives a weak link between any two of its candidates.
      </li>
      <li>
        Overlooking a chain that comes back to its start. If it leaves a candidate on a strong link
        and returns to it on a strong link, that candidate is true and can be placed.
      </li>
      <li>
        Assuming an AIC always tracks one digit. Switching digits mid-chain, through bivalue cell
        links, is exactly what separates an AIC from an X-Chain.
      </li>
    </ul>
    <h2>Related techniques</h2>
    <p>
      An AIC generalizes the single-digit <TechniqueLink technique={SolutionTechniqueEnum.XChain} />
      , the bivalue-only <TechniqueLink technique={SolutionTechniqueEnum.XYChain} /> and the colors
      of <TechniqueLink technique={SolutionTechniqueEnum.SimpleColoring} />. If a chain feels too
      heavy, a three-cell <TechniqueLink technique={SolutionTechniqueEnum.XYWing} /> often reaches
      the same elimination faster.
    </p>
    <FaqPage heading="AIC FAQ" entries={FAQ_ENTRIES} />
    <Sources entries={SOURCES} />
    <TechniqueNavigation technique={SolutionTechniqueEnum.AIC} />
  </main>
);

import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { HowTo } from "../../seo/component/how-to.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { TechniqueLink } from "../component/technique-link.component.tsx";
import { TechniqueNavigation } from "../component/technique-navigation.component.tsx";
import { TechniquePageHeader } from "../component/technique-page-header.component.tsx";
import { TechniqueWorkedExample } from "../component/technique-worked-example.component.tsx";
import { xyChainPageMetadata } from "../metadata/xy-chain-page.metadata.ts";

const EXAMPLE_BOARD =
  ".916748.3.34.1.76987639.1.4189.63.4.35742198646298.31.615239478723.4..9.948.5..3.";

const HOW_TO_STEPS = [
  {
    name: "Map every bivalue cell",
    text: "List every cell with exactly two remaining candidates, along with what those two candidates are.",
  },
  {
    name: "Link cells that share a candidate",
    text: "Connect two bivalue cells if they see each other and share a candidate. That shared candidate is the link between them.",
  },
  {
    name: "Follow the chain to a consistent endpoint value",
    text: "Trace a path where each cell’s incoming and outgoing links use its two different candidates, until the chain’s two endpoints share their remaining, unlinked candidate.",
  },
  {
    name: "Erase that candidate from shared peers",
    text: "Remove the endpoints’ shared candidate from any cell, outside the chain, that sees both endpoints.",
  },
];

const FAQ_ENTRIES = [
  {
    question: "Is an XY-Wing just a short XY-Chain?",
    answer:
      "Yes. An XY-Wing is the three-cell case: a pivot and two pincers. An XY-Chain is the general form, with as many intermediate cells as the board provides.",
  },
  {
    question: "Do the chain cells need to be connected in a straight line?",
    answer:
      "No. Each link just needs the two cells to see each other, through any row, column or box. The chain can zigzag across the grid in any direction.",
  },
  {
    question: "How is an XY-Chain different from an X-Chain?",
    answer:
      "An X-Chain follows one digit across many cells using strong and weak links on that single value. An XY-Chain follows bivalue cells instead, changing which digit is “active” at every step along the path.",
  },
  {
    question: "Can an XY-Chain eliminate more than one candidate at once?",
    answer:
      "Yes, as the worked example shows. Every cell that sees both endpoints loses the shared candidate, and a chain’s endpoints can often be seen by more than one other cell.",
  },
];

const SOURCES = [
  {
    work: "Chains and Loops: XY-Chain",
    publisher: "HoDoKu",
    url: "https://hodoku.sourceforge.net/en/tech_chains.php#xyc",
  },
  {
    work: "XY-Chains",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/XY_Chains",
  },
];

export const XyChainPage = () => (
  <main>
    <PageHero>
      <TechniquePageHeader metadata={xyChainPageMetadata} sources={SOURCES} />
      <p className="page-hero__lead">
        A chain of two-candidate cells. Erase the end digit from every cell that sees both ends.
      </p>
      <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.XYChain}>
        The chain r4c7 → r9c7 → r9c6 → r6c6 is linked by 2, 6 and 7, so one of its two ends is 5.
        r4c4 and r6c9 see both ends, and the solver erases 5 from them.
      </TechniqueWorkedExample>
    </PageHero>
    <p>
      An XY-Chain links bivalue cells end to end, each one sharing a candidate with the next, so
      that the chain’s two endpoints agree on one value between them and that value can be erased
      from every cell both endpoints see.
    </p>
    <h2>Worked example</h2>
    <p>
      r4c7 holds 2 and 5. r9c7 holds 2 and 6 and shares column 7 with it. r9c6 holds 6 and 7 and
      shares row 9 with r9c7. r6c6 holds 5 and 7 and shares column 6 with r9c6. If r4c7 is not 5, it
      is 2. Then r9c7 is 6, r9c6 is 7 and r6c6 is 5. So either r4c7 or r6c6 is 5.
    </p>
    <p>
      r4c4 sits in row 4 with r4c7 and in the centre box with r6c6, so it sees both ends. r6c9 sits
      in the middle-right box with r4c7 and in row 6 with r6c6, so it sees both ends too. Each of
      them held 5 and 7. The 5 goes, and both cells must be 7.
    </p>
    <p>
      On the Sudoku Explainer scale an XY-Chain starts at 7.0. It needs reasoning across a whole
      path of cells rather than a fixed small pattern.
    </p>
    <h2>When an XY-Chain applies</h2>
    <p>
      An XY-Wing is a three-cell XY-Chain. The same idea extends to any length: string together
      cells that each carry exactly two candidates, where consecutive cells share one value in
      common. At each interior cell, one of its two candidates connects back to the previous cell
      and the other connects forward to the next one — the two values alternate down the chain like
      a line of dominoes.
    </p>
    <p>
      The proof follows the chain from one end. Assume the first cell holds the value that links it
      to the second cell. The second cell then cannot hold that value, so it must take its own other
      candidate, which forces the third cell, and so on to the last cell, which ends up holding the
      candidate that the first cell gave up. If the first cell does not hold the linking value, it
      holds that candidate itself. Either way, one of the two endpoints always holds it.
    </p>
    <h2>How to spot an XY-Chain</h2>
    <HowTo name="How to spot an XY-Chain in Sudoku" steps={HOW_TO_STEPS} />
    <h2>Common mistakes</h2>
    <ul>
      <li>
        Allowing a chain cell with three or more candidates. Every cell in an XY-Chain must be
        strictly bivalue for the alternating argument to hold.
      </li>
      <li>
        Reusing the same candidate for both the incoming and outgoing link at one cell. Each
        interior cell must alternate between its two different values.
      </li>
      <li>
        Eliminating the wrong candidate. Only the value shared by both endpoints — not any value
        seen along the way — can be erased from their common peers.
      </li>
      <li>
        Stopping the search at short chains. XY-Chains can run through many cells; a pattern that
        fails at three or four cells might still close a few links later.
      </li>
    </ul>
    <h2>Related techniques</h2>
    <p>
      An XY-Chain is a longer <TechniqueLink technique={SolutionTechniqueEnum.XYWing} />, and where
      an <TechniqueLink technique={SolutionTechniqueEnum.XChain} /> stays on one digit this one hops
      between bivalue cells. Both are special cases of the{" "}
      <TechniqueLink technique={SolutionTechniqueEnum.AIC} />, which allows any mix of links.
    </p>
    <FaqPage heading="XY-Chain FAQ" entries={FAQ_ENTRIES} />
    <Sources entries={SOURCES} />
    <TechniqueNavigation technique={SolutionTechniqueEnum.XYChain} />
  </main>
);

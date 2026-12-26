import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import Link from 'next/link';

import { FaqPage } from '../../../../seo/component/faq-page.component.tsx';
import { HowTo } from '../../../../seo/component/how-to.component.tsx';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { TechniquePageHeader } from '../../../../technique/component/technique-page-header.component.tsx';
import { TechniqueSummary } from '../../../../technique/component/technique-summary.component.tsx';
import { TechniqueWorkedExample } from '../../../../technique/component/technique-worked-example.component.tsx';
import { simpleColoringPageMetadata } from '../../../../technique/metadata/simple-coloring-page.metadata.ts';
import { skyscraperPageMetadata } from '../../../../technique/metadata/skyscraper-page.metadata.ts';
import { techniquesPageMetadata } from '../../../../technique/metadata/techniques-page.metadata.ts';
import { turbotFishPageMetadata } from '../../../../technique/metadata/turbot-fish-page.metadata.ts';
import { twoStringKitePageMetadata } from '../../../../technique/metadata/two-string-kite-page.metadata.ts';
import { xChainPageMetadata } from '../../../../technique/metadata/x-chain-page.metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(turbotFishPageMetadata);

const EXAMPLE_BOARD = '.2...9.1..6.8.4..9.7..23.....536..4..1...5...6....7.3.236..14..1.....9.3.5...61..';

const HOW_TO_STEPS = [
    {
        name: 'List the strong links for one digit',
        text: 'For one digit, mark every row, column and box where it has exactly two candidates.'
    },
    {
        name: 'Join two strong links with a weak link',
        text: 'Find two of those links where a cell of one sees a cell of the other through a shared row, column or box.'
    },
    {
        name: 'Erase the digit from cells seeing both ends',
        text: 'The two cells left over are the chain’s ends. Remove the digit from every cell, outside the chain, that sees both.'
    }
];

const FAQ_ENTRIES = [
    {
        question: 'Is a Turbot Fish a fish?',
        answer: 'Not in the X-Wing sense. It is a four-cell single-digit chain; the name is historical. Suuudokuuu’s engine finds it as an X-Chain.'
    },
    {
        question: 'How is a Turbot Fish related to the Skyscraper and the 2-String Kite?',
        answer: 'Both are Turbot Fish. The Skyscraper uses two parallel lines, the 2-String Kite a row and a column joined in a box, and the general Turbot Fish allows any unit for each link.'
    }
];

const TurbotFishPage = () => (
    <main>
        <TechniquePageHeader metadata={turbotFishPageMetadata} />
        <p>
            A Turbot Fish is a four-cell chain on one digit: a strong link, a weak link, and a second strong link, where each strong link
            can come from a row, a column or a box. One end of the chain always holds the digit, so any cell that sees both ends cannot.
        </p>
        <TechniqueSummary>
            <p>
                Find two units where a digit has exactly two candidates, with one candidate of each seeing the other. The two remaining
                candidates are the chain’s ends; one of them holds the digit, so erase it from every cell that sees both.
            </p>
        </TechniqueSummary>
        <h2>How Suuudokuuu finds a Turbot Fish</h2>
        <p>
            The Turbot Fish is the shortest <Link href={xChainPageMetadata.path}>X-Chain</Link> there is, and Suuudokuuu finds it with the
            X-Chain detector rather than a detector of its own. That detector searches shortest chains first, so four-cell chains like this
            one are what it reaches for before anything longer, and the hint and the solver report them as X-Chains. The{' '}
            <Link href={skyscraperPageMetadata.path}>Skyscraper</Link> and the{' '}
            <Link href={twoStringKitePageMetadata.path}>2-String Kite</Link> are the two best-known Turbot Fish shapes; the example below is
            neither, because one of its strong links lives in a box.
        </p>
        <p>
            The logic does not care which kind of unit each link uses. A strong link only says that if one cell is not the digit, the other
            is. The weak link says the two middle cells cannot both be the digit. Chain them and one end is always forced: if the first end
            is empty of the digit, the strong link puts it in the second cell, the weak link clears the third, and the second strong link
            puts it in the fourth.
        </p>
        <h2>Worked example</h2>
        <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.XChain}>
            A position from a Hard puzzle in the rated sample. On 9, row 3 holds only r3c1 and r3c3, box 7 holds only r9c1 and r9c3, and
            r3c3 and r9c3 share column 3. One of the ends r3c1 and r9c1 is 9, so r4c1 and r5c1 cannot be.
        </TechniqueWorkedExample>
        <p>
            The first strong link is row 3, where 9 fits only r3c1 and r3c3. The weak link runs down column 3 from r3c3 to r9c3. The second
            strong link is box 7, where 9 fits only r9c3 and r9c1 — r9c3 and r9c1 also share row 9, but it is the box that confines the
            digit to those two cells. The chain’s ends, r3c1 and r9c1, both sit in column 1, so every other cell of column 1 that still
            carries 9 loses it: r4c1 and r5c1.
        </p>
        <h2>How to spot a Turbot Fish</h2>
        <HowTo name="How to spot a Turbot Fish in Sudoku" steps={HOW_TO_STEPS} />
        <h2>Common mistakes</h2>
        <ul>
            <li>Ignoring box links. A box with only two candidates for the digit is as good a strong link as a row or a column.</li>
            <li>Joining two strong links that share a cell. Then there is no weak link in the middle, only one longer strong chain.</li>
            <li>Forgetting the cells in the ends’ own unit. When both ends share a line, the whole rest of that line is cleared.</li>
        </ul>
        <p>
            Long runs of strong links alone are handled by <Link href={simpleColoringPageMetadata.path}>Simple Coloring</Link>, and longer
            alternating chains by the X-Chain itself. Every pattern the engine implements is on the{' '}
            <Link href={techniquesPageMetadata.path}>technique index</Link>.
        </p>
        <FaqPage heading="Turbot Fish FAQ" entries={FAQ_ENTRIES} />
    </main>
);

export default TurbotFishPage;

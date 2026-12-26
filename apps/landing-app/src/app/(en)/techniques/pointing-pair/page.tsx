import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { FaqPage } from '../../../../seo/components/faq-page/faq-page.tsx';
import { HowTo } from '../../../../seo/components/how-to/how-to.tsx';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';
import { TechniqueLink } from '../../../../techniques/components/technique-link/technique-link.tsx';
import { TechniqueNavigation } from '../../../../techniques/components/technique-navigation/technique-navigation.tsx';
import { TechniquePageHeader } from '../../../../techniques/components/technique-page-header/technique-page-header.tsx';
import { TechniqueSummary } from '../../../../techniques/components/technique-summary/technique-summary.tsx';
import { TechniqueWorkedExample } from '../../../../techniques/components/technique-worked-example/technique-worked-example.tsx';

import { pointingPairPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(pointingPairPageMetadata);

const EXAMPLE_BOARD = '9.3.....2..2.....1..7..2.36..6..3.2...1.4......5....6..3......4.74.8...962.4.7...';

const HOW_TO_STEPS = [
    {
        name: 'Choose a box that is missing a digit',
        text: 'Work box by box and pick a digit the box still needs. Boxes with three or four blanks give the best odds.'
    },
    {
        name: 'Mark every cell in the box that can hold it',
        text: 'Cross out cells blocked by their row or column. You are looking for exactly two survivors.'
    },
    {
        name: 'Check whether the two survivors share a line',
        text: 'Both in the same row, or both in the same column, is what makes the pair point. Two cells sitting diagonally prove nothing.'
    },
    {
        name: 'Erase the digit from the rest of that line',
        text: 'Delete the candidate from the six cells of the line that lie outside the box, then look for a naked or hidden single among them.'
    }
];

const FAQ_ENTRIES = [
    {
        question: 'Is a pointing pair the same as a locked candidate?',
        answer: 'Yes. “Locked candidate type 1” and “box-line interaction” are the same deduction. Suuudokuuu names it Pointing Pair when two cells are involved and Pointing Triple when three are.'
    },
    {
        question: 'Does a pointing pair ever place a digit?',
        answer: 'Not by itself. It only removes candidates. Those removals frequently turn a nearby cell into a naked single or a digit into a hidden single, which is where the placement comes from.'
    },
    {
        question: 'What is the difference from box line reduction?',
        answer: 'A pointing pair starts in a box and eliminates along a line. Box line reduction starts on a line and eliminates inside a box. Same intersection, opposite direction of reasoning.'
    },
    {
        question: 'Do I need full pencil marks to use it?',
        answer: 'You need the candidates for one digit in one box, which is easy to work out by cross-hatching. Full pencil marks make the pattern obvious but are not required to find it.'
    }
];

const PointingPairPage = () => (
    <main>
        <TechniquePageHeader metadata={pointingPairPageMetadata} />
        <p>
            A pointing pair occurs when a digit can only go in two cells of a box and both of those cells lie on the same row or column, so
            the digit can be erased from every other cell of that line. Many solvers and apps call it locked candidates, or pointing.
        </p>
        <TechniqueSummary>
            <p>
                Two cells, one box, one line. Because the box must contain the digit somewhere, and both of its remaining homes sit on the
                same line, the digit is committed to that line inside the box and cannot appear anywhere else along it.
            </p>
        </TechniqueSummary>
        <h2>When a pointing pair applies</h2>
        <p>
            A pointing pair is the first technique on this list that never places a digit. It removes candidates, and those removals are
            what make the next single visible. The logic is short: every box contains each digit exactly once, so if a digit has only two
            possible cells left in a box and both share a row, the digit is definitely in that row. Anything else on the row, outside the
            box, can therefore lose the candidate.
        </p>
        <p>
            The technique is also known as a locked candidate or box-line interaction of type one. The direction matters: a pointing pair
            reasons from the box outward to the line. The reverse deduction, from a line inward to a box, is box line reduction and is
            listed separately.
        </p>
        <p>
            Pointing pairs are extremely common in medium puzzles. They usually appear the moment a box loses most of its blanks, because
            the surviving candidates for a digit get squeezed into a single band of three cells.
        </p>
        <h2>Worked example</h2>
        <TechniqueWorkedExample board={EXAMPLE_BOARD} technique={SolutionTechniqueEnum.PointingPair}>
            In the bottom-left box the digit 1 survives only in r7c1 and r8c1, both in column 1. The solver therefore erases 1 from r3c1.
        </TechniqueWorkedExample>
        <p>
            The bottom-left box has four empty cells: r7c1, r7c3, r8c1 and r9c3. Only r7c1 and r8c1 can still take a 1, and they sit one
            above the other in column 1. Whichever of the two ends up holding the digit, column 1 gets its 1 from inside that box.
        </p>
        <p>
            Column 1 has one other cell that still listed 1 as a candidate, r3c1, and it is now impossible. Removing it leaves r3c1 with 4,
            5 and 8. Nothing was placed, but the column is one step closer to a single, which is exactly what an intersection technique is
            for.
        </p>
        <h2>How to spot a pointing pair</h2>
        <HowTo name="How to spot a pointing pair in Sudoku" steps={HOW_TO_STEPS} />
        <h2>Common mistakes</h2>
        <ul>
            <li>Erasing the candidate from the wrong direction, that is from the rest of the box instead of the rest of the line.</li>
            <li>
                Accepting two survivors that are not aligned. If the pair is diagonal inside the box, the digit is not locked to any line
                and there is nothing to remove.
            </li>
            <li>
                Forgetting that the two pair cells keep the candidate. A pointing pair says nothing about which of the two takes the digit.
            </li>
            <li>Skipping the follow-up scan. The elimination is only useful if you then look for the single it exposed.</li>
        </ul>
        <h2>Related techniques</h2>
        <p>
            The eliminations from a pointing pair routinely expose a fresh <TechniqueLink technique={SolutionTechniqueEnum.HiddenSingle} />{' '}
            or <TechniqueLink technique={SolutionTechniqueEnum.NakedSingle} />. The same idea with three cells is a{' '}
            <TechniqueLink technique={SolutionTechniqueEnum.PointingTriple} />, and the same box and line overlap read in the opposite
            direction is <TechniqueLink technique={SolutionTechniqueEnum.BoxLineReduction} />.
        </p>
        <FaqPage heading="Pointing pair FAQ" entries={FAQ_ENTRIES} />
        <TechniqueNavigation technique={SolutionTechniqueEnum.PointingPair} />
    </main>
);

export default PointingPairPage;

import { Trans } from '@lingui/react/macro';
import Link from 'next/link';

import { FaqPage } from '../../seo/component/faq-page.component.tsx';
import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';
import { techniquesPageMetadata } from '../../technique/metadata/techniques-page.metadata.ts';

export const HowToPlayFaq = () => {
    const faqEntries = [
        {
            question: <Trans>Can a Sudoku have two solutions?</Trans>,
            answer: (
                <Trans>
                    A well-formed Sudoku never does. If a puzzle has more than one valid completion it is considered broken, because logic
                    alone can no longer point to a single answer.
                </Trans>
            )
        },
        {
            question: <Trans>Do you ever have to guess?</Trans>,
            answer: (
                <Trans>
                    No. Every puzzle Suuudokuuu generates is checked for a unique solution at generation time, so no cell ever requires a
                    guess — and the bundled Hell-difficulty puzzles are additionally cross-checked by two independent solving algorithms, a
                    Dancing Links exact-cover solver and a bitmask solver, before they ship. Any position that looks ambiguous just needs a
                    technique that has not been tried yet.
                </Trans>
            )
        },
        {
            question: <Trans>What is the difference between a clue and a candidate?</Trans>,
            answer: (
                <Trans>
                    A clue, or given, is a digit printed on the board before you start. A candidate is a digit you are still considering for
                    a blank cell, based on what its row, column and box currently rule out.
                </Trans>
            )
        },
        {
            question: <Trans>Do I need pen and paper to solve Sudoku?</Trans>,
            answer: (
                <Trans>
                    No. Notes mode in an app tracks candidates for you and updates them automatically as you place digits, and undo takes
                    back a mistake without erasing.
                </Trans>
            )
        },
        {
            question: <Trans>What is the fastest way to get better at Sudoku?</Trans>,
            answer: (
                <Trans>
                    Learn techniques in difficulty order rather than memorising every pattern at once. The{' '}
                    <Link href={buildLocalizedPagePath(techniquesPageMetadata)}>sudoku techniques index</Link> lists them from full house up
                    to the subset patterns, each with a worked example.
                </Trans>
            )
        }
    ];

    return <FaqPage heading={<Trans>How to play Sudoku FAQ</Trans>} entries={faqEntries} />;
};

import { useFieldSnapshot } from '@suuudokuuu/field-core/react';
import { FieldGame } from '@suuudokuuu/field-dom';
import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { useState } from 'react';

import { isDefined } from '@rnw-community/shared';

import type { App } from '@modelcontextprotocol/ext-apps';
import type { FieldEngine } from '@suuudokuuu/field-core';
import type { FieldGameLabelsInterface } from '@suuudokuuu/field-dom';
import type { MouseEvent } from 'react';

const labels: FieldGameLabelsInterface = {
    board: {
        board: 'Sudoku board',
        cell: ({ x, y, value }) => `Row ${y + 1}, column ${x + 1}, ${value === defaultSudokuConfig.blankCellValue ? 'empty' : value}`
    },
    numberPad: {
        numberPad: 'Number pad',
        digit: (value, remaining) => `Enter ${value}, ${remaining} remaining`,
        candidateMode: 'Notes',
        undo: 'Undo',
        redo: 'Redo'
    },
    stepPlayer: {
        stepPlayer: 'Walkthrough',
        previousStep: 'Previous step',
        nextStep: 'Next step',
        resetSteps: 'Restart walkthrough',
        applySteps: 'Apply to board',
        stepProgress: (step, total) => `Step ${step} of ${total}`
    }
};

interface Props {
    readonly app: App;
    readonly engine: FieldEngine;
    readonly givenCellKeys: ReadonlySet<string>;
    readonly playUrl: string;
}

export const SudokuBoard = ({ app, engine, givenCellKeys, playUrl }: Props) => {
    const [hasLinkFailed, setHasLinkFailed] = useState(false);
    const { isWon } = useFieldSnapshot(engine);
    const completionMessage = isWon ? 'Solved! Every row, column, and box is complete.' : '';

    const renderNarration = () => null;

    const openInApp = (event: MouseEvent<HTMLAnchorElement>) => {
        if (!isDefined(app.getHostCapabilities()?.openLinks)) {
            return;
        }

        event.preventDefault();
        app.openLink({ url: playUrl })
            .then(result => void setHasLinkFailed(result.isError === true))
            .catch(() => void setHasLinkFailed(true));
    };

    return (
        <>
            <FieldGame engine={engine} givenCellKeys={givenCellKeys} labels={labels} narrationRenderer={renderNarration} />
            <p className="board-status" role="status">
                {completionMessage}
            </p>
            <footer>
                <a href={playUrl} onClick={openInApp} rel="noreferrer" target="_blank">
                    Open in Suuudokuuu
                </a>
                {hasLinkFailed && (
                    <p role="status">The host could not open this link. Copy its address to open the puzzle in your browser.</p>
                )}
            </footer>
        </>
    );
};

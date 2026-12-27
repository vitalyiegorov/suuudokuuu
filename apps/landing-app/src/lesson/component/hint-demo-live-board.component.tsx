'use client';

import { setupI18n } from '@lingui/core';
import '@suuudokuuu/field-dom/styles.css';
import { FieldEngine, HintLevelEnum, findHintStepScript } from '@suuudokuuu/field-core';
import { useFieldSnapshot } from '@suuudokuuu/field-core/react';
import { FieldBoard, getGivenCellKeys } from '@suuudokuuu/field-dom';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { useState } from 'react';

import { isDefined } from '@rnw-community/shared';

import { SITE_PLAY_URL } from '../../@generic/constant/site-play-url.constant.ts';
import { CLIENT_MESSAGES } from '../../i18n/constant/client-messages.constant.ts';
import { buildFieldLabels } from '../../technique/util/build-field-labels.util.ts';

import { HintDemoPanel } from './hint-demo-panel.component.tsx';

interface Props {
    puzzle: string;
}

export const HintDemoLiveBoard = ({ puzzle }: Props) => {
    const [i18n] = useState(() => setupI18n({ locale: document.documentElement.lang, messages: CLIENT_MESSAGES }));
    const fieldLabels = buildFieldLabels(i18n);
    const [engine] = useState(() => new FieldEngine({ sudokuString: puzzle, difficulty: DifficultyEnum.Medium, showAutoCandidates: true }));
    const snapshot = useFieldSnapshot(engine);
    const givenCellKeys = getGivenCellKeys(puzzle);
    const { hintLevel, hintPageCount, hintPageIndex, stepIndex, stepScript } = snapshot;

    const handleHint = () => {
        const script = findHintStepScript(engine.Sudoku);

        if (isDefined(script)) {
            engine.startStepScript(script, HintLevelEnum.TECHNIQUE);
        }
    };

    if (!isDefined(stepScript)) {
        return (
            <div className="technique-embed__live">
                <FieldBoard engine={engine} givenCellKeys={givenCellKeys} labels={fieldLabels.board} />
                <button className="technique-embed__action" onClick={handleHint} type="button">
                    Give me a hint
                </button>
                <p className="technique-embed__footer">
                    Pick a cell and type a digit, or ask for a hint. <a href={SITE_PLAY_URL}>Play full puzzles</a>.
                </p>
            </div>
        );
    }

    return (
        <div className="technique-embed__live">
            <FieldBoard engine={engine} givenCellKeys={givenCellKeys} labels={fieldLabels.board} />
            <HintDemoPanel
                engine={engine}
                hintLevel={hintLevel}
                hintPageCount={hintPageCount}
                hintPageIndex={hintPageIndex}
                stepIndex={stepIndex}
                stepScript={stepScript}
            />
        </div>
    );
};

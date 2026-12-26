import { describe } from 'bun:test';

import { it } from '@effect/vitest';
import { DifficultyEnum, getCellKey } from '@suuudokuuu/generator';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import { assert } from 'chai';
import * as Effect from 'effect/Effect';

import { isDefined } from '@rnw-community/shared';

import { FieldEngine } from '../../src/field-engine/class/field-engine.class';
import { HintLevelEnum } from '../../src/step-script/enum/hint-level.enum';
import { HintRegionKindEnum } from '../../src/step-script/enum/hint-region-kind.enum';
import { StepScriptStepKindEnum } from '../../src/step-script/enum/step-script-step-kind.enum';
import { buildStepScriptState } from '../../src/step-script/util/build-step-script-state.util';
import { findHintStepScript } from '../../src/step-script/util/find-hint-step-script.util';
import { findRevealStepScript } from '../../src/step-script/util/find-reveal-step-script.util';
import { revealStepLinks } from '../../src/step-script/util/reveal-step-links.util';

import type { StepScriptBranchStepInterface } from '../../src/step-script/interface/step-script-branch-step.interface';
import type { StepScriptInterface } from '../../src/step-script/interface/step-script.interface';

const chainBoard = '.3.1.......17..63.5..623..1...2...13..38.1..61..3.48..357986142894512367.1.437.8.';
const hiddenPairToSingleBoard = '.....53........2......915.79..4.312.3.1.6.74...2.1.9.3.3.7..65..751.68396.....47.';
const nakedPairToSingleBoard = '..3.2.....2.38.74..4....23...7...92..5283.1....1..2.5.39..15..2274968.1.51.2.3.9.';
const forcingBoard = '..3..2.6.9..3.1...1.2.5..8.........2..5..3.98...4..1....7.....5.2..6....4.19.....';
const longBranchImplicationCount = 10;
const firstGroupedLinkCount = 7;
const forcingHintIndex = 4;

const createEngine = (sudokuString: string): FieldEngine => new FieldEngine({ sudokuString, difficulty: DifficultyEnum.Medium });

const requireHint = (engine: FieldEngine): StepScriptInterface => {
    const script = findHintStepScript(engine.Sudoku, engine.getSnapshot().eliminatedCandidates);

    assert(script !== null, 'Expected a hint script');

    return script;
};

const findBranchHint = (): { engine: FieldEngine; script: StepScriptInterface; branch: StepScriptBranchStepInterface } => {
    const engine = new FieldEngine({ sudokuString: forcingBoard, difficulty: DifficultyEnum.Medium, showAutoCandidates: true });

    let script = requireHint(engine);

    for (let hintIndex = 0; hintIndex < forcingHintIndex; hintIndex += 1) {
        engine.startStepScript(script);
        engine.applyStepScript();
        script = requireHint(engine);
    }

    const branch = script.steps.find(step => step.kind === StepScriptStepKindEnum.SHOW_BRANCH);

    assert(branch?.kind === StepScriptStepKindEnum.SHOW_BRANCH, 'Expected a forcing branch');

    return { engine, script, branch };
};

const collectRevealedImplicationCounts = (engine: FieldEngine, stepIndex: number): number[] => {
    const counts: number[] = [];

    engine.hintSkipToEnd();

    for (let pageIndex = engine.getSnapshot().hintPageIndex; pageIndex >= 0; pageIndex -= 1) {
        const snapshot = engine.getSnapshot();

        if (snapshot.hintLevel === HintLevelEnum.WALKTHROUGH && snapshot.stepIndex === stepIndex) {
            counts.unshift(snapshot.revealedImplicationCount);
        }

        engine.hintBack();
    }

    return counts;
};

describe('hint pages', () => {
    it.effect('publishes no pages without a script and ignores page commands', () =>
        Effect.sync(() => {
            const engine = createEngine(chainBoard);

            assert.strictEqual(engine.hintNext(), false);
            assert.strictEqual(engine.hintSkipToEnd(), 0);
            engine.hintBack();
            assert.deepInclude(engine.getSnapshot(), {
                hintPageIndex: 0,
                hintPageCount: 0,
                revealedImplicationCount: 0,
                stepIndex: 0,
                isNextPageCharged: false
            });
        })
    );

    it.effect('counts the level pages and one page per step, without the pages that repeat the pattern page or the placement page', () =>
        Effect.sync(() => {
            const engine = createEngine(chainBoard);
            const script = requireHint(engine);

            engine.startStepScript(script, HintLevelEnum.TECHNIQUE);

            assert.deepEqual(
                script.steps.slice(0, 2).map(step => step.kind),
                [StepScriptStepKindEnum.RevealCandidates, StepScriptStepKindEnum.StrikeCandidates]
            );
            assert.isAbove(script.steps.length, 3);
            assert.deepInclude(engine.getSnapshot(), { hintPageIndex: 0, hintPageCount: script.steps.length });

            engine.startStepScript(script, HintLevelEnum.PATTERN);

            assert.deepInclude(engine.getSnapshot(), { hintLevel: HintLevelEnum.PATTERN, hintPageCount: script.steps.length - 1 });

            engine.hintNext();

            assert.deepInclude(engine.getSnapshot(), { hintLevel: HintLevelEnum.WALKTHROUGH, stepIndex: 1 });

            engine.startStepScript(script);

            assert.deepInclude(engine.getSnapshot(), {
                hintLevel: HintLevelEnum.WALKTHROUGH,
                hintPageCount: script.steps.length,
                stepIndex: 0
            });
        })
    );

    it.effect('teaches the reported naked pair and the naked single it leaves in four pages over the whole row', () =>
        Effect.sync(() => {
            const engine = createEngine(nakedPairToSingleBoard);
            const script = requireHint(engine);
            const cellName = ({ x, y }: { readonly x: number; readonly y: number }): string => `r${y + 1}c${x + 1}`;
            const readPage = (): [HintLevelEnum, StepScriptStepKindEnum, SolutionTechniqueEnum, number] => {
                const { hintLevel, revealedImplicationCount, stepIndex } = engine.getSnapshot();
                const step = script.steps[stepIndex];
                assert(isDefined(step));
                const { kind, narration } = step;
                const { candidateCellKeys } = revealStepLinks(buildStepScriptState(script, stepIndex, hintLevel), revealedImplicationCount);

                return [hintLevel, kind, narration.technique, candidateCellKeys.size];
            };
            const [revealStep, strikeStep] = script.steps;
            assert(isDefined(revealStep) && isDefined(strikeStep));

            engine.startStepScript(script, HintLevelEnum.TECHNIQUE);

            const pages = [readPage()];

            while (engine.getSnapshot().hintPageIndex < engine.getSnapshot().hintPageCount - 1) {
                engine.hintNext();
                pages.push(readPage());
            }

            assert.deepStrictEqual(
                pages.map(([hintLevel, kind, technique]) => [hintLevel, kind, technique]),
                [
                    [HintLevelEnum.TECHNIQUE, StepScriptStepKindEnum.RevealCandidates, SolutionTechniqueEnum.NakedPair],
                    [HintLevelEnum.PATTERN, StepScriptStepKindEnum.RevealCandidates, SolutionTechniqueEnum.NakedPair],
                    [HintLevelEnum.WALKTHROUGH, StepScriptStepKindEnum.StrikeCandidates, SolutionTechniqueEnum.NakedPair],
                    [HintLevelEnum.WALKTHROUGH, StepScriptStepKindEnum.PlaceValue, SolutionTechniqueEnum.NakedSingle]
                ]
            );
            assert.deepStrictEqual(
                pages.slice(0, 3).map(([, , , candidateCellCount]) => candidateCellCount),
                [9, 9, 9]
            );
            assert.deepInclude(buildStepScriptState(script, 0, HintLevelEnum.TECHNIQUE), {
                hintRegion: { kind: HintRegionKindEnum.ROW, number: 1 }
            });
            assert.strictEqual(revealStep.narration.cells.map(cellName).join(' '), 'r1c2 r1c8');
            assert.deepStrictEqual(revealStep.narration.values, [6, 8]);
            assert(strikeStep.kind === StepScriptStepKindEnum.StrikeCandidates, 'Expected the naked pair strike');
            assert.deepStrictEqual(
                strikeStep.eliminations.filter(({ cell }) => cellName(cell) === 'r1c7').map(({ value }) => value),
                [6, 8]
            );
            assert.deepInclude(script.placement, { value: 5 });
            assert.strictEqual(cellName(script.placement?.cell ?? { x: -1, y: -1 }), 'r1c7');
        })
    );

    it.effect('narrates a hidden pair that unlocks a hidden single once per page', () =>
        Effect.sync(() => {
            const engine = createEngine(hiddenPairToSingleBoard);
            const script = requireHint(engine);
            const readPage = (): [HintLevelEnum, StepScriptStepKindEnum, SolutionTechniqueEnum] => {
                const { hintLevel, stepIndex } = engine.getSnapshot();
                const step = script.steps[stepIndex];
                assert(isDefined(step));
                const { kind, narration } = step;

                return [hintLevel, kind, narration.technique];
            };

            engine.startStepScript(script, HintLevelEnum.TECHNIQUE);

            const pages = [readPage()];

            while (engine.getSnapshot().hintPageIndex < engine.getSnapshot().hintPageCount - 1) {
                engine.hintNext();
                pages.push(readPage());
            }

            assert.deepStrictEqual(pages, [
                [HintLevelEnum.TECHNIQUE, StepScriptStepKindEnum.RevealCandidates, SolutionTechniqueEnum.HiddenPair],
                [HintLevelEnum.PATTERN, StepScriptStepKindEnum.RevealCandidates, SolutionTechniqueEnum.HiddenPair],
                [HintLevelEnum.WALKTHROUGH, StepScriptStepKindEnum.StrikeCandidates, SolutionTechniqueEnum.HiddenPair],
                [HintLevelEnum.WALKTHROUGH, StepScriptStepKindEnum.PlaceValue, SolutionTechniqueEnum.HiddenSingle]
            ]);
        })
    );

    it.effect('moves whole steps past a step whose only page repeats the pattern page', () =>
        Effect.sync(() => {
            const engine = createEngine(chainBoard);
            const [revealStep, strikeStep, ...laterSteps] = requireHint(engine).steps;
            assert(isDefined(revealStep) && isDefined(strikeStep));

            engine.startStepScript({ ...requireHint(engine), steps: [strikeStep, revealStep, ...laterSteps] }, HintLevelEnum.PATTERN);
            engine.hintNext();

            assert.deepInclude(engine.getSnapshot(), { hintLevel: HintLevelEnum.WALKTHROUGH, stepIndex: 0 });
            assert.strictEqual(engine.stepScriptNext(), true);
            assert.deepInclude(engine.getSnapshot(), { hintLevel: HintLevelEnum.WALKTHROUGH, stepIndex: 2 });
            assert.strictEqual(engine.stepScriptBack(), true);
            assert.deepInclude(engine.getSnapshot(), { hintLevel: HintLevelEnum.WALKTHROUGH, stepIndex: 0 });
        })
    );

    it.effect('reports a new level only the first time Next reveals it', () =>
        Effect.sync(() => {
            const engine = createEngine(chainBoard);
            const script = requireHint(engine);

            engine.startStepScript(script, HintLevelEnum.TECHNIQUE);

            assert.strictEqual(engine.getSnapshot().isNextPageCharged, true);
            assert.strictEqual(engine.hintNext(), true);
            assert.deepInclude(engine.getSnapshot(), { hintLevel: HintLevelEnum.PATTERN, hintPageIndex: 1, isNextPageCharged: true });
            assert.strictEqual(engine.hintNext(), true);
            assert.deepInclude(engine.getSnapshot(), {
                hintLevel: HintLevelEnum.WALKTHROUGH,
                hintPageIndex: 2,
                stepIndex: 1,
                isNextPageCharged: false
            });
            assert.strictEqual(engine.hintNext(), false);
            assert.deepInclude(engine.getSnapshot(), { hintLevel: HintLevelEnum.WALKTHROUGH, hintPageIndex: 3, stepIndex: 3 });

            engine.hintBack();
            engine.hintBack();
            engine.hintBack();

            assert.deepInclude(engine.getSnapshot(), { hintLevel: HintLevelEnum.TECHNIQUE, hintPageIndex: 0, isNextPageCharged: false });

            engine.hintBack();

            assert.strictEqual(engine.getSnapshot().hintPageIndex, 0);
            assert.strictEqual(engine.hintNext(), false);
            assert.strictEqual(engine.hintNext(), false);
            assert.strictEqual(engine.hintSkipToEnd(), 0);
            assert.deepInclude(engine.getSnapshot(), {
                hintPageIndex: script.steps.length - 1,
                stepIndex: script.steps.length - 1
            });
            assert.strictEqual(engine.hintNext(), false);
            assert.strictEqual(engine.getSnapshot().hintPageIndex, script.steps.length - 1);
        })
    );

    it.effect('counts every level a skip to the end reveals', () =>
        Effect.sync(() => {
            const engine = createEngine(chainBoard);
            const script = requireHint(engine);

            engine.startStepScript(script, HintLevelEnum.TECHNIQUE);

            assert.strictEqual(engine.hintSkipToEnd(), 2);
            assert.strictEqual(engine.hintSkipToEnd(), 0);

            engine.startStepScript(script, HintLevelEnum.PATTERN);

            assert.strictEqual(engine.hintSkipToEnd(), 1);

            engine.startStepScript(script);

            assert.strictEqual(engine.hintSkipToEnd(), 0);
            engine.stopStepScript();
            assert.deepInclude(engine.getSnapshot(), { hintPageIndex: 0, hintPageCount: 0, hintLevel: HintLevelEnum.WALKTHROUGH });
        })
    );

    it.effect('shows an explicit reveal on one page without levels', () =>
        Effect.sync(() => {
            const engine = createEngine(chainBoard);
            const revealScript = findRevealStepScript(engine.Sudoku);

            assert(revealScript !== null, 'Expected a reveal script');
            engine.startStepScript(revealScript, HintLevelEnum.TECHNIQUE);

            assert.deepInclude(engine.getSnapshot(), { hintLevel: HintLevelEnum.WALKTHROUGH, hintPageCount: 1, stepIndex: 0 });
            assert.strictEqual(engine.hintNext(), false);
            assert.strictEqual(engine.hintSkipToEnd(), 0);
        })
    );

    it.effect('reveals a short forcing branch one implication per page', () =>
        Effect.sync(() => {
            const { engine, script, branch } = findBranchHint();
            const branchIndex = script.steps.indexOf(branch);
            const implicationCount = branch.branch.implications.length;

            engine.startStepScript(script, HintLevelEnum.TECHNIQUE);

            assert.isAtMost(implicationCount, 6);
            assert.deepEqual(
                collectRevealedImplicationCounts(engine, branchIndex),
                Array.from({ length: implicationCount }, (_, index) => index + 1)
            );

            const { stepIndex, hintLevel, revealedImplicationCount } = engine.getSnapshot();
            const branchState = buildStepScriptState(script, branchIndex);

            assert.strictEqual(
                revealStepLinks(buildStepScriptState(script, stepIndex, hintLevel), revealedImplicationCount).revealedImplicationCount,
                0
            );
            const partialState = revealStepLinks(branchState, 2);

            assert.strictEqual(partialState.revealedImplicationCount, 2);
            assert.deepEqual(partialState.candidateCellKeys, new Set(branch.narration.cells.slice(0, 3).map(getCellKey)));
            assert.deepEqual(revealStepLinks(partialState, implicationCount + 5), branchState);
            assert.strictEqual(branchState.revealedImplicationCount, implicationCount);
        })
    );

    it.effect('reveals a forcing branch of more than six implications in groups of four', () =>
        Effect.sync(() => {
            const { engine, script, branch } = findBranchHint();
            const implications = Array.from(
                { length: longBranchImplicationCount },
                (_, index) => branch.branch.implications[index % branch.branch.implications.length]
            ).filter(isDefined);
            const longBranch = { ...branch, branch: { ...branch.branch, implications } };
            const longScript = { ...script, steps: script.steps.map(step => (step === branch ? longBranch : step)) };

            engine.startStepScript(longScript);

            assert.deepEqual(collectRevealedImplicationCounts(engine, script.steps.indexOf(branch)), [4, 8, 10]);

            const sevenLinkBranch = { ...branch, branch: { ...branch.branch, implications: implications.slice(0, firstGroupedLinkCount) } };

            engine.startStepScript({ ...script, steps: script.steps.map(step => (step === branch ? sevenLinkBranch : step)) });

            assert.deepEqual(collectRevealedImplicationCounts(engine, script.steps.indexOf(branch)), [4, firstGroupedLinkCount]);
        })
    );

    it.effect('keeps step navigation on whole steps for plain playback', () =>
        Effect.sync(() => {
            const { engine, script, branch } = findBranchHint();
            const branchIndex = script.steps.indexOf(branch);

            engine.startStepScript(script);

            while (engine.getSnapshot().stepIndex <= branchIndex) {
                engine.stepScriptNext();
            }

            engine.stepScriptBack();

            assert.deepInclude(engine.getSnapshot(), {
                stepIndex: branchIndex,
                revealedImplicationCount: branch.branch.implications.length
            });
            assert.strictEqual(engine.stepScriptReset(), true);
            assert.deepInclude(engine.getSnapshot(), { hintPageIndex: 0, stepIndex: 0 });
        })
    );
});

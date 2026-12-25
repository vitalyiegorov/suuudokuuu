import { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

import { CODEC_HEADER } from '../../@generic/constants/codec-header.constant';
import { GAME_STATE_V2_FORMAT } from '../../@generic/constants/game-state-v2-format.constant';
import { GRID_CELL_COUNT } from '../../@generic/constants/grid-cell-count.constant';
import { GRID_EMPTY_CELL } from '../../@generic/constants/grid-empty-cell.constant';
import { SOLUTION_STEP_FORMAT } from '../../@generic/constants/solution-step-format.constant';
import { base64urlCodec } from '../../@generic/utils/base64url-codec.util';
import { cellPositionsCodec } from '../../@generic/utils/cell-positions-codec.util';
import { clampToRange } from '../../@generic/utils/clamp-to-range.util';
import { collectEmptyCells } from '../../@generic/utils/collect-empty-cells.util';
import { givensCodec } from '../../@generic/utils/givens-codec.util';
import { packedValuesCodec } from '../../@generic/utils/packed-values-codec.util';

import type { SolutionStepInterface } from '../../@generic/interfaces/solution-step.interface';

export class GameStateBinaryCodec {
    private readonly maxTimestamp = 2 ** SOLUTION_STEP_FORMAT.timestampBits - 1;

    encode(field: string, steps: SolutionStepInterface[], maxMistakes: number, isChallenge: boolean): string {
        if (field.length !== GRID_CELL_COUNT) {
            throw new Error('Invalid sudoku field length');
        }

        const givens = this.removeStepsFromField(field, steps);
        const out = new BitOutputStream();

        out.write(GAME_STATE_V2_FORMAT.version, CODEC_HEADER.versionBits);
        out.write(isChallenge ? 1 : 0, 1);
        out.write(0, GAME_STATE_V2_FORMAT.reservedBits);
        out.write(clampToRange(maxMistakes, CODEC_HEADER.maxMistakesLimit), CODEC_HEADER.maxMistakesBits);

        givensCodec.write(out, givens);

        if (isChallenge) {
            this.writeSteps(out, givens, steps);
        }

        return CODEC_HEADER.prefix + base64urlCodec.encode(out.bytes());
    }

    decode(payload: string): [string, SolutionStepInterface[], number, boolean, number] {
        const input = new BitInputStream(base64urlCodec.decode(payload));

        const version = input.read(CODEC_HEADER.versionBits);
        if (version !== GAME_STATE_V2_FORMAT.version) {
            throw new Error('Unsupported game state version');
        }

        const isChallenge = input.read(1) === 1;
        input.read(GAME_STATE_V2_FORMAT.reservedBits);

        const maxMistakes = input.read(CODEC_HEADER.maxMistakesBits);
        const field = givensCodec.read(input);
        const steps = isChallenge ? this.readSteps(input, field) : [];
        const elapsedTime = steps.reduce((total, step) => total + step.ts, 0);

        return [field, steps, maxMistakes, isChallenge, elapsedTime];
    }

    private removeStepsFromField(field: string, steps: SolutionStepInterface[]): string {
        const chars = field.split('');

        for (const step of steps) {
            chars[step.cellIndex] = GRID_EMPTY_CELL;
        }

        return chars.join('');
    }

    private writeSteps(out: BitOutputStream, givens: string, steps: SolutionStepInterface[]): void {
        const emptyCells = collectEmptyCells(givens);
        if (steps.length > emptyCells.length) {
            throw new Error('Too many solution steps');
        }

        out.write(steps.length, GAME_STATE_V2_FORMAT.stepCountBits);

        cellPositionsCodec.write(
            out,
            emptyCells,
            steps.map(step => step.cellIndex),
            'Invalid solution step cell'
        );
        packedValuesCodec.write(
            out,
            steps.map(step => step.value)
        );

        for (const step of steps) {
            out.write(clampToRange(step.ts, this.maxTimestamp), SOLUTION_STEP_FORMAT.timestampBits);
        }
    }

    private readSteps(input: BitInputStream, field: string): SolutionStepInterface[] {
        const emptyCells = collectEmptyCells(field);

        const count = input.read(GAME_STATE_V2_FORMAT.stepCountBits);
        if (count > emptyCells.length) {
            throw new Error('Invalid solution step count');
        }

        const cellIndexes = cellPositionsCodec.read(input, emptyCells, count, 'Invalid solution step position');
        const values = packedValuesCodec.read(input, count);

        const timestamps: number[] = [];
        for (let stepIndex = 0; stepIndex < count; stepIndex += 1) {
            timestamps.push(input.read(SOLUTION_STEP_FORMAT.timestampBits));
        }

        return cellIndexes.map((cellIndex, stepIndex) => ({
            cellIndex,
            value: values[stepIndex],
            ts: timestamps[stepIndex]
        }));
    }
}

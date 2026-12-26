import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { DifficultyEnum, Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';
import { getHellCorpusRecord, hellCorpusSize } from '@suuudokuuu/hell-corpus';
import { forgePuzzle } from '@suuudokuuu/puzzle-forge';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { isNumber } from '@rnw-community/shared';

import { DIFFICULTY_NAMES, RATED_DIFFICULTY_LADDER } from '../src/difficulty/constants/difficulty-name.constant.ts';
import { buildTierTechniqueReports } from '../src/rating/utils/build-tier-technique-reports.util.ts';

import type { RatedDifficultyType } from '../src/difficulty/types/rated-difficulty.type.ts';
import type { RatedSamplePuzzleInterface } from '../src/rating/interfaces/rated-sample-puzzle.interface.ts';

const RATING_SAMPLE_SIZE = 40;
const SAMPLE_FILE_PATH = fileURLToPath(new URL('../src/rating/constants/rating-sample.constant.ts', import.meta.url));
const REPORTS_FILE_PATH = fileURLToPath(new URL('../src/rating/constants/tier-technique-reports.constant.ts', import.meta.url));
const FORGE_ATTEMPT_BUDGET = 256;
const IN_BAND_RETRY_LIMIT = 8;

const forgeInBandPuzzle = (difficulty: RatedDifficultyType): RatedSamplePuzzleInterface => {
    for (let attempt = 0; attempt < IN_BAND_RETRY_LIMIT; attempt += 1) {
        const forged = forgePuzzle(difficulty, FORGE_ATTEMPT_BUDGET);

        if (forged.isInBand) {
            return { puzzle: forged.sudoku.toString(), rating: forged.rating, isRatingCeiling: forged.isRatingCeiling };
        }
    }

    throw new Error(`The forge could not place a ${DIFFICULTY_NAMES[difficulty]} board inside its band`);
};

const buildTierSample = (difficulty: RatedDifficultyType): RatedSamplePuzzleInterface[] => {
    if (difficulty === DifficultyEnum.Hell) {
        return Array.from({ length: RATING_SAMPLE_SIZE }, (_, index) =>
            getHellCorpusRecord(Math.floor((index * hellCorpusSize) / RATING_SAMPLE_SIZE))
        ).map(record => ({
            puzzle: Sudoku.fromString(record.puzzle, defaultSudokuConfig).toString(),
            rating: record.rating,
            isRatingCeiling: record.isCeiling
        }));
    }

    return Array.from({ length: RATING_SAMPLE_SIZE }, () => forgeInBandPuzzle(difficulty));
};

const getTierConstantName = (difficulty: RatedDifficultyType): string => `${DIFFICULTY_NAMES[difficulty].toUpperCase()}_SAMPLE`;

const renderSampleEntry = (entry: RatedSamplePuzzleInterface): string =>
    `    { puzzle: '${entry.puzzle}', rating: ${entry.rating.toFixed(1)}, isRatingCeiling: ${String(entry.isRatingCeiling)} }`;

const renderTier = (difficulty: RatedDifficultyType, entries: RatedSamplePuzzleInterface[]): string =>
    [`const ${getTierConstantName(difficulty)}: RatedSamplePuzzleInterface[] = [`, entries.map(renderSampleEntry).join(',\n'), '];'].join(
        '\n'
    );

const renderSampleFile = (tiers: string[]): string =>
    [
        "import { DifficultyEnum } from '@suuudokuuu/generator';",
        '',
        "import type { RatedDifficultyType } from '../../difficulty/types/rated-difficulty.type.ts';",
        "import type { RatedSamplePuzzleInterface } from '../interfaces/rated-sample-puzzle.interface.ts';",
        '',
        `export const RATING_SAMPLE_SIZE = ${RATING_SAMPLE_SIZE};`,
        '',
        tiers.join('\n\n'),
        '',
        'export const RATING_SAMPLE_PUZZLES: Record<RatedDifficultyType, RatedSamplePuzzleInterface[]> = {',
        RATED_DIFFICULTY_LADDER.map(
            difficulty => `    [DifficultyEnum.${DIFFICULTY_NAMES[difficulty]}]: ${getTierConstantName(difficulty)}`
        ).join(',\n'),
        '};',
        '',
        'export const RATING_SAMPLE_TOTAL = RATING_SAMPLE_SIZE * Object.keys(RATING_SAMPLE_PUZZLES).length;',
        ''
    ].join('\n');

const renderTechniqueName = (key: string, value: unknown): unknown =>
    /technique(?:Reached)?$/iu.test(key) && isNumber(value) ? `SolutionTechniqueEnum.${SolutionTechniqueEnum[value]}` : value;

const renderReportsFile = (samples: (readonly [RatedDifficultyType, RatedSamplePuzzleInterface[]])[]): string =>
    [
        "import { DifficultyEnum } from '@suuudokuuu/generator';",
        "import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';",
        '',
        "import type { TierTechniqueReportInterface } from '../interfaces/tier-technique-report.interface.ts';",
        '',
        `export const TIER_TECHNIQUE_REPORTS: TierTechniqueReportInterface[] = ${JSON.stringify(
            buildTierTechniqueReports(samples),
            renderTechniqueName
        )
            .replaceAll(/"(\w+)":/gu, '$1:')
            .replaceAll(/"(SolutionTechniqueEnum\.\w+)"/gu, '$1')
            .replaceAll(/"(Newbie|Easy|Medium|Hard|Nightmare|Hell)"/gu, 'DifficultyEnum.$1')};`,
        ''
    ].join('\n');

const generateRatingSample = (): void => {
    const samples = RATED_DIFFICULTY_LADDER.map(difficulty => {
        const entries = buildTierSample(difficulty);

        process.stdout.write(`${DIFFICULTY_NAMES[difficulty]}: ${entries.length} puzzles forged\n`);

        return [difficulty, entries] as const;
    });

    writeFileSync(SAMPLE_FILE_PATH, renderSampleFile(samples.map(([difficulty, entries]) => renderTier(difficulty, entries))), 'utf8');
    writeFileSync(REPORTS_FILE_PATH, renderReportsFile(samples), 'utf8');
    process.stdout.write(`Wrote ${SAMPLE_FILE_PATH} and ${REPORTS_FILE_PATH}\n`);
};

generateRatingSample();

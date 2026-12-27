import { describe, expect, it } from 'bun:test';

import { GRID_CELL_COUNT } from '../../src/@generic/constant/grid-cell-count.constant.ts';
import { GRID_EMPTY_CELL } from '../../src/@generic/constant/grid-empty-cell.constant.ts';
import { decodeGameStateV2 } from '../../src/binary-codec/util/decode-game-state-v2.util.ts';
import { GameStateSerializer } from '../../src/game-state/class/game-state-serializer.class.ts';
import { givens as givensMask } from '../@generic/constant/givens.constant.ts';
import { solvedBoard } from '../@generic/constant/solved-board.constant.ts';

import type { SolutionStepInterface } from '../../src/@generic/interface/solution-step.interface.ts';

const buildStepsForEmptyCells = (): SolutionStepInterface[] => {
    const steps: SolutionStepInterface[] = [];

    for (let cellIndex = 0; cellIndex < GRID_CELL_COUNT; cellIndex += 1) {
        if (givensMask.charAt(cellIndex) === GRID_EMPTY_CELL) {
            steps.push({ cellIndex, value: parseInt(solvedBoard.charAt(cellIndex), 10), ts: cellIndex % 250 });
        }
    }

    return steps;
};

describe('decodeGameStateV2', () => {
    const completeLink =
        '_KAPIThhRGUxFDDkJq4zrJuyYhUEGSYmTqzAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACT0S-KZF8v1fH639FVUxiuIHCpgj8BAYKDA4QFBYeICIkKiwuMDQ4OjxAQkRKTFBUVlxeYGRmaGxwcnR2fH6AgoqMkJKUlpqcA';

    describe('decode', () => {
        it('should throw for unsupported version', () => {
            expect.assertions(1);

            expect(() => decodeGameStateV2('AAAA')).toThrow('Unsupported game state version');
        });

        it('should throw for invalid characters', () => {
            expect.assertions(1);

            expect(() => decodeGameStateV2('$$$$')).toThrow('Invalid base64url character');
        });

        it('should throw for truncated payloads', () => {
            expect.assertions(1);

            const truncated = completeLink.slice(1, Math.floor(completeLink.length / 2));

            expect(() => decodeGameStateV2(truncated)).toThrow();
        });
    });

    describe('frozen v2 links', () => {
        const serializer = new GameStateSerializer();
        const steps = buildStepsForEmptyCells();
        const cases: [string, string, ReturnType<GameStateSerializer['decode']>][] = [
            ['puzzle without steps or with steps omitted', '_IAPIThhRGUxFDDkJq4zrJuyYhUEGSYmTqA', [givensMask, [], 3, false, 0]],
            ['zero mistakes', '_IADIThhRGUxFDDkJq4zrJuyYhUEGSYmTqA', [givensMask, [], 0, false, 0]],
            ['five mistakes', '_IAXIThhRGUxFDDkJq4zrJuyYhUEGSYmTqA', [givensMask, [], 5, false, 0]],
            ['immortal preset', '_IGPIThhRGUxFDDkJq4zrJuyYhUEGSYmTqA', [givensMask, [], 99, false, 0]],
            ['clamped mistake limit', '_IP_IThhRGUxFDDkJq4zrJuyYhUEGSYmTqA', [givensMask, [], 255, false, 0]],
            ['completed challenge', completeLink, [givensMask, steps, 3, true, 2040]],
            [
                '51 steps at 12 seconds each',
                '_KAPIThhRGUxFDDkJq4zrJuyYhUEGSYmTqzAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACT0S-KZF8v1fH639FVUxiuIHCpgj8GBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYA',
                [givensMask, steps.map(step => ({ ...step, ts: 12 })), 3, true, 612]
            ],
            ['partial challenge', '_KADIThhRGUxFDDkJq4zrJuyYhUEGSYmTqHAAAAAAASeiWAgMFBgcICg', [givensMask, steps.slice(0, 7), 0, true, 41]],
            ['challenge without steps', '_KGPIThhRGUxFDDkJq4zrJuyYhUEGSYmTqAA', [givensMask, [], 99, true, 0]],
            ['empty field', '_IAAAAAAAAAAAAAAAAA', [GRID_EMPTY_CELL.repeat(GRID_CELL_COUNT), [], 0, false, 0]],
            ['full field', '_IAP_____________qy6VEuYJhiCeXy7zHCZ_IDLsXPRSkwVqrhJksfbVmCSofA', [solvedBoard, [], 3, false, 0]],
            [
                'boundary timestamps',
                '_KAPIThhRGUxFDDkJq4zrJuyYhUEGSYmTqCAAQAH-',
                [
                    givensMask,
                    [
                        { cellIndex: 2, value: 4, ts: 0 },
                        { cellIndex: 3, value: 6, ts: 255 }
                    ],
                    3,
                    true,
                    255
                ]
            ],
            [
                'clamped timestamp',
                '_KAPIThhRGUxFDDkJq4zrJuyYhUEGSYmTqBAP_A',
                [givensMask, [{ cellIndex: 2, value: 4, ts: 255 }], 3, true, 255]
            ],
            [
                'challenge with sample steps',
                '_KAPIThhRGUxFDDkJq4zrJuyYhUEGSYmTqDABDSFklsg',
                [
                    givensMask,
                    [
                        { cellIndex: 2, value: 4, ts: 100 },
                        { cellIndex: 5, value: 6, ts: 150 },
                        { cellIndex: 8, value: 2, ts: 200 }
                    ],
                    3,
                    true,
                    450
                ]
            ],
            [
                'sum of timestamp deltas',
                '_KAPIThhRGUxFDDkJq4zrJuyYhUEGSYmTqDABDSEyS2Q',
                [
                    givensMask,
                    [
                        { cellIndex: 2, value: 4, ts: 50 },
                        { cellIndex: 5, value: 6, ts: 75 },
                        { cellIndex: 8, value: 2, ts: 100 }
                    ],
                    3,
                    true,
                    225
                ]
            ],
            [
                'multiple 8-bit deltas',
                '_KAMIThhRGUxFDDkJwnWk1tVJL6NKfbEwDAAAAtklsgA',
                [
                    `..${givensMask.slice(2)}`,
                    [
                        { cellIndex: 0, value: 1, ts: 100 },
                        { cellIndex: 1, value: 2, ts: 150 },
                        { cellIndex: 2, value: 3, ts: 200 }
                    ],
                    3,
                    true,
                    450
                ]
            ],
            [
                'two maximum deltas',
                '_KAMIThhRGUxFDDkJwnWk1tVJL6NKfbEwCAAA__-A',
                [
                    `..${givensMask.slice(2)}`,
                    [
                        { cellIndex: 0, value: 1, ts: 255 },
                        { cellIndex: 1, value: 2, ts: 255 }
                    ],
                    3,
                    true,
                    510
                ]
            ],
            [
                'edge indexes and values',
                '_KANIThhRGUxFDDkJG6JlmTMmgbuHKVZsDAzZEz__4AA',
                [
                    '.3..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..7.',
                    [
                        { cellIndex: 0, value: 1, ts: 255 },
                        { cellIndex: 80, value: 9, ts: 255 },
                        { cellIndex: 40, value: 5, ts: 128 }
                    ],
                    3,
                    true,
                    638
                ]
            ]
        ];

        it.each(cases)('decodes %s', (_, link, expected) => {
            expect(decodeGameStateV2(link.slice(1))).toStrictEqual(expected);
            expect(serializer.decode(link)).toStrictEqual(expected);
        });
    });
});

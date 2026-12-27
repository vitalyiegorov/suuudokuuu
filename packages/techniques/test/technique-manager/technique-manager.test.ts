import { describe, expect, it } from 'bun:test';

import { Sudoku, defaultSudokuConfig, getFieldCell } from '@suuudokuuu/generator';

import { CandidateContext } from '../../src/@generic/class/candidate-context.class.ts';
import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum.ts';
import { TechniqueManager } from '../../src/technique-manager/class/technique-manager.class.ts';
import { interactiveTechniqueOrder } from '../../src/technique-manager/constant/interactive-technique-order.constant.ts';

import type { TechniqueSearchTargetInterface } from '../../src/@generic/interface/technique-search-target.interface.ts';
import type { TechniqueStrategyInterface } from '../../src/@generic/interface/technique-strategy.interface.ts';

const createEmptyStrategy = (): TechniqueStrategyInterface => ({
    find: () => [],
    technique: SolutionTechniqueEnum.FullHouse
});

const xWingEnabledBoard = [
    '...6.....',
    '..6......',
    '57.3.1.86',
    '125973648',
    '698.1.732',
    '437268.5.',
    '86..5..1.',
    '.5182649.',
    '.4.13.865'
];

const forcingChainBoard = '000000051000000023004005000000000600000130000007680000429006500370400000810000000';

const boxLineEnabledBoard = [
    '.1.36..4.',
    '.3..5....',
    '24.9....8',
    '829..5..6',
    '453.26...',
    '761.39...',
    '68.29...1',
    '.925.....',
    '.746..9..'
];

describe('TechniqueManager', () => {
    it('should find the easiest next logical step', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '12345678.',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........'
        );
        const manager = new TechniqueManager(sudoku);

        expect(manager.findNextStep()).toEqual<unknown>(
            expect.objectContaining({
                technique: SolutionTechniqueEnum.FullHouse,
                cell: getFieldCell(sudoku.Field, { x: 8, y: 0 }),
                value: 9
            })
        );
    });

    it('should identify an exact player move', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '12345678.',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........'
        );
        const manager = new TechniqueManager(sudoku);
        const result = manager.identifyMove({ ...getFieldCell(sudoku.Field, { x: 8, y: 0 }), value: 9 });

        expect(result).toEqual({ technique: SolutionTechniqueEnum.FullHouse, value: 9 });
    });

    it('should prefer the simplest technique when several apply', () => {
        expect.assertions(2);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '12345678.',
            '.........',
            '.........',
            '.....7...',
            '2143.....',
            '...8.....',
            '.........',
            '....6....',
            '.........'
        );
        const manager = new TechniqueManager(sudoku);

        expect(manager.findNextStep()).toEqual<unknown>(
            expect.objectContaining({
                technique: SolutionTechniqueEnum.FullHouse,
                cell: getFieldCell(sudoku.Field, { x: 8, y: 0 }),
                value: 9
            })
        );
        expect(manager.identifyMove({ ...getFieldCell(sudoku.Field, { x: 4, y: 4 }), value: 9 }).technique).toBe(
            SolutionTechniqueEnum.NakedSingle
        );
    });

    it('should classify a placement enabled by an x-wing elimination', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(defaultSudokuConfig, ...xWingEnabledBoard);
        const targetCell = getFieldCell(sudoku.Field, { x: 0, y: 8 });
        const result = new TechniqueManager(sudoku).identifyMove({ ...targetCell, value: 2 });

        expect(result).toEqual({ technique: SolutionTechniqueEnum.XWing, value: 2 });
    });

    it('should not attribute an x-wing that does not force the played cell, even though a composed chain does', () => {
        expect.assertions(2);

        const sudoku = Sudoku.fromStrings(defaultSudokuConfig, ...xWingEnabledBoard);
        const targetCell = getFieldCell(sudoku.Field, { x: 0, y: 0 });
        const result = new TechniqueManager(sudoku).identifyMove({ ...targetCell, value: 3 });

        expect(result.technique).not.toBe(SolutionTechniqueEnum.XWing);
        expect(result).toEqual({ technique: SolutionTechniqueEnum.HiddenSingle, value: 3 });
    });

    it('should prefer the simplest enabling technique for a forced placement', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(defaultSudokuConfig, ...boxLineEnabledBoard);
        const targetCell = getFieldCell(sudoku.Field, { x: 5, y: 6 });
        const result = new TechniqueManager(sudoku).identifyMove({ ...targetCell, value: 3 });

        expect(result).toEqual({ technique: SolutionTechniqueEnum.BoxLineReduction, value: 3 });
    });

    it('should never justify a value that contradicts the solution', () => {
        expect.assertions(1);

        const justifiedWrongMoves: string[] = [];

        for (const board of [xWingEnabledBoard, boxLineEnabledBoard]) {
            const sudoku = Sudoku.fromStrings(defaultSudokuConfig, ...board);
            const context = CandidateContext.fromSudoku(sudoku);
            const manager = new TechniqueManager(sudoku);

            for (const cell of context.getBlankCells().slice(0, 6)) {
                const correctValue = sudoku.getCorrectValue(cell);

                for (const value of context.getCandidates(cell).filter(candidate => candidate !== correctValue)) {
                    const { technique } = manager.identifyMove({ ...cell, value });

                    if (technique !== SolutionTechniqueEnum.Guess) {
                        justifiedWrongMoves.push(`r${cell.y + 1}c${cell.x + 1}=${value} as ${SolutionTechniqueEnum[technique]}`);
                    }
                }
            }
        }

        expect(justifiedWrongMoves).toEqual([]);
    });

    it('should classify every move the interactive ladder can explain exactly as the full ladder does', () => {
        expect.assertions(2);

        const divergences: string[] = [];
        const explainedTechniques = new Set<SolutionTechniqueEnum>();

        for (const board of [xWingEnabledBoard, boxLineEnabledBoard]) {
            const sudoku = Sudoku.fromStrings(defaultSudokuConfig, ...board);
            const context = CandidateContext.fromSudoku(sudoku);
            const manager = new TechniqueManager(sudoku);

            for (const cell of context.getBlankCells()) {
                const move = { ...cell, value: sudoku.getCorrectValue(cell) };
                const fullResult = manager.identifyMove(move);

                if (interactiveTechniqueOrder.includes(fullResult.technique)) {
                    explainedTechniques.add(fullResult.technique);

                    const interactiveResult = manager.identifyMove(move, interactiveTechniqueOrder);

                    if (interactiveResult.technique !== fullResult.technique) {
                        divergences.push(`r${cell.y + 1}c${cell.x + 1} ${SolutionTechniqueEnum[fullResult.technique]}`);
                    }
                }
            }
        }

        expect(divergences).toEqual([]);
        expect(explainedTechniques.size).toBeGreaterThan(1);
    });

    it('should downgrade a forcing chain move to a guess on the interactive ladder', () => {
        expect.assertions(2);

        const sudoku = Sudoku.fromString(forcingChainBoard, defaultSudokuConfig);
        const manager = new TechniqueManager(sudoku);
        const move = { ...getFieldCell(sudoku.Field, { x: 2, y: 0 }), value: 3 };

        expect(manager.identifyMove(move)).toEqual({ technique: SolutionTechniqueEnum.NishioForcingChain, value: 3 });
        expect(manager.identifyMove(move, interactiveTechniqueOrder)).toEqual({ technique: SolutionTechniqueEnum.Guess, value: 3 });
    });

    it('should mark unsupported moves as guesses', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........'
        );
        const manager = new TechniqueManager(sudoku);
        const cell = getFieldCell(sudoku.Field, { x: 0, y: 0 });
        const result = manager.identifyMove({ ...cell, value: sudoku.getCorrectValue(cell) });

        expect(result).toEqual({ technique: SolutionTechniqueEnum.Guess, value: sudoku.getCorrectValue(cell) });
    });

    it('should preserve the supplied value when classifying a guess', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........'
        );
        const cell = getFieldCell(sudoku.Field, { x: 0, y: 0 });
        const suppliedValue = sudoku.getCorrectValue(cell) === 1 ? 2 : 1;
        const result = new TechniqueManager(sudoku).identifyMove({ ...cell, value: suppliedValue });

        expect(result).toEqual({ technique: SolutionTechniqueEnum.Guess, value: suppliedValue });
    });

    it('passes the move target through the single strategy find method', () => {
        expect.assertions(3);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '12345678.',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........'
        );
        const targetCell = getFieldCell(sudoku.Field, { x: 8, y: 0 });
        let findCalls = 0;
        let receivedTarget: TechniqueSearchTargetInterface | undefined;
        const strategy: TechniqueStrategyInterface = {
            technique: SolutionTechniqueEnum.FullHouse,
            find: (_context, target) => {
                findCalls += 1;
                receivedTarget = target;

                return [
                    {
                        technique: SolutionTechniqueEnum.FullHouse,
                        cell: targetCell,
                        value: 9,
                        kind: 'placement' as const,
                        eliminations: [],
                        reasonCells: [targetCell]
                    }
                ];
            }
        };

        const targetMove = { ...targetCell, value: 9 };
        const result = new TechniqueManager(sudoku, [strategy]).identifyMove(targetMove);

        expect(result.technique).toBe(SolutionTechniqueEnum.FullHouse);
        expect(findCalls).toBe(1);
        expect(receivedTarget).toEqual({ cell: targetMove, value: 9, intent: 'direct' });
    });

    it('passes the move target through the single strategy find method for the enabling pass', () => {
        expect.assertions(2);

        const sudoku = Sudoku.fromStrings(defaultSudokuConfig, ...boxLineEnabledBoard);
        const targetCell = getFieldCell(sudoku.Field, { x: 5, y: 6 });
        const receivedTargets: (TechniqueSearchTargetInterface | undefined)[] = [];
        const strategy: TechniqueStrategyInterface = {
            technique: SolutionTechniqueEnum.BoxLineReduction,
            find: (_context, target) => {
                receivedTargets.push(target);

                return [];
            }
        };

        const targetMove = { ...targetCell, value: 3 };
        const result = new TechniqueManager(sudoku, [strategy]).identifyMove(targetMove);

        expect(result.technique).toBe(SolutionTechniqueEnum.Guess);
        expect(receivedTargets[1]).toEqual({ cell: targetMove, value: 3, intent: 'enabling' });
    });

    it('should not treat an eliminated candidate as a justified placement', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromString('.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize), defaultSudokuConfig);
        const targetCell = getFieldCell(sudoku.Field, { x: 0, y: 0 });
        const strategy: TechniqueStrategyInterface = {
            technique: SolutionTechniqueEnum.XWing,
            find: () => [
                {
                    technique: SolutionTechniqueEnum.XWing,
                    cell: targetCell,
                    value: 2,
                    kind: 'elimination',
                    eliminations: [{ cell: targetCell, value: 1 }],
                    reasonCells: []
                }
            ]
        };

        const result = new TechniqueManager(sudoku, [strategy]).identifyMove({ ...targetCell, value: 1 });

        expect(result.technique).toBe(SolutionTechniqueEnum.Guess);
    });

    it('should classify an elimination deduction with the played value', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromString('.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize), defaultSudokuConfig);
        const targetCell = getFieldCell(sudoku.Field, { x: 0, y: 0 });
        const eliminations = sudoku
            .getCellCandidates(targetCell)
            .filter(value => value !== 1)
            .map(value => ({ cell: targetCell, value }));
        const strategy: TechniqueStrategyInterface = {
            technique: SolutionTechniqueEnum.XWing,
            find: () => [
                {
                    technique: SolutionTechniqueEnum.XWing,
                    cell: targetCell,
                    value: 2,
                    kind: 'elimination',
                    eliminations,
                    reasonCells: []
                }
            ]
        };

        const result = new TechniqueManager(sudoku, [strategy]).identifyMove({ ...targetCell, value: 1 });

        expect(result).toEqual({ technique: SolutionTechniqueEnum.XWing, value: 1 });
    });

    it('should not match an elimination deduction that targets another cell', () => {
        expect.assertions(2);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '12345678.',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........'
        );
        const targetCell = getFieldCell(sudoku.Field, { x: 8, y: 0 });
        const otherCell = getFieldCell(sudoku.Field, { x: 0, y: 1 });
        const strategy: TechniqueStrategyInterface = {
            technique: SolutionTechniqueEnum.XWing,
            find: () => [
                {
                    technique: SolutionTechniqueEnum.XWing,
                    cell: otherCell,
                    value: 2,
                    kind: 'elimination',
                    eliminations: [{ cell: otherCell, value: 9 }],
                    reasonCells: []
                }
            ]
        };

        const result = new TechniqueManager(sudoku, [strategy]).identifyMove({ ...targetCell, value: 9 });

        expect(sudoku.getCellCandidates(otherCell)).toContain(9);
        expect(result.technique).toBe(SolutionTechniqueEnum.Guess);
    });

    it('should fall through to a guess when the composed pass reaches a contradiction', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '12345678.',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........'
        );
        const victimCell = getFieldCell(sudoku.Field, { x: 8, y: 0 });
        const strategy: TechniqueStrategyInterface = {
            technique: SolutionTechniqueEnum.XWing,
            find: context =>
                context.getCandidates(victimCell).includes(9)
                    ? [
                          {
                              technique: SolutionTechniqueEnum.XWing,
                              cell: victimCell,
                              value: 9,
                              kind: 'elimination',
                              eliminations: [{ cell: victimCell, value: 9 }],
                              reasonCells: []
                          }
                      ]
                    : []
        };

        const result = new TechniqueManager(sudoku, [strategy]).identifyMove({ ...getFieldCell(sudoku.Field, { x: 4, y: 4 }), value: 1 });

        expect(result).toEqual({ technique: SolutionTechniqueEnum.Guess, value: 1 });
    });

    it('should use a guess when no strategy finds a logical step', () => {
        expect.assertions(2);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........',
            '.........'
        );
        const manager = new TechniqueManager(sudoku, [createEmptyStrategy()]);
        const result = manager.findNextStep();

        const cell = getFieldCell(sudoku.Field, { x: 0, y: 0 });

        expect(result).toEqual({
            technique: SolutionTechniqueEnum.Guess,
            cell,
            value: sudoku.getCorrectValue(cell),
            kind: 'guess',
            eliminations: [],
            reasonCells: [cell]
        });
        expect(result?.reasonCells).toEqual([cell]);
    });

    it('should return null when the puzzle has no blank cells', () => {
        expect.assertions(1);

        const sudoku = Sudoku.fromStrings(
            defaultSudokuConfig,
            '123456789',
            '456789123',
            '789123456',
            '214365897',
            '365897214',
            '897214365',
            '531642978',
            '642978531',
            '978531642'
        );
        const manager = new TechniqueManager(sudoku, [createEmptyStrategy()]);

        expect(manager.findNextStep()).toBeNull();
    });
});

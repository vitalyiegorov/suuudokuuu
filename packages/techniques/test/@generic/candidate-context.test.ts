import { describe, expect, it } from 'bun:test';

import { Sudoku, defaultSudokuConfig, getFieldCell } from '@suuudokuuu/generator';

import { CandidateContext } from '../../src/@generic/class/candidate-context.class.ts';

import type { CandidateMapType } from '../../src/@generic/type/candidate-map.type.ts';
import type { CellInterface } from '@suuudokuuu/generator';

const getCellKey = (cell: CellInterface): string => `${cell.y}:${cell.x}`;

describe('CandidateContext', () => {
    it('should return candidates from candidate map', () => {
        expect.assertions(2);

        const field = Sudoku.fromString(
            '.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize),
            defaultSudokuConfig
        ).Field;
        const candidateMap: CandidateMapType = {
            [getCellKey(getFieldCell(field, { x: 0, y: 0 }))]: [1, 2],
            [getCellKey(getFieldCell(field, { x: 1, y: 0 }))]: [3]
        };
        const context = CandidateContext.fromCandidateMap(defaultSudokuConfig, field, candidateMap);

        expect(context.getCandidates(getFieldCell(field, { x: 0, y: 0 }))).toEqual([1, 2]);
        expect(context.getCandidates(getFieldCell(field, { x: 1, y: 1 }))).toEqual([]);
    });

    it('should preserve a snapshot when the supplied candidate map changes', () => {
        expect.assertions(1);

        const field = Sudoku.fromString(
            '.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize),
            defaultSudokuConfig
        ).Field;
        const candidates = [1, 2];
        const candidateMap: CandidateMapType = {
            [getCellKey(getFieldCell(field, { x: 0, y: 0 }))]: candidates
        };
        const context = CandidateContext.fromCandidateMap(defaultSudokuConfig, field, candidateMap);

        candidates.pop();

        expect(context.getCandidates(getFieldCell(field, { x: 0, y: 0 }))).toEqual([1, 2]);
    });

    it('should not allow returned candidates to mutate the snapshot', () => {
        expect.assertions(2);

        const field = Sudoku.fromString(
            '.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize),
            defaultSudokuConfig
        ).Field;
        const context = CandidateContext.fromCandidateMap(defaultSudokuConfig, field, {
            [getCellKey(getFieldCell(field, { x: 0, y: 0 }))]: [1, 2]
        });

        expect(() => Object.defineProperty(context.getCandidates(getFieldCell(field, { x: 0, y: 0 })), '0', { value: 9 })).toThrow();
        expect(context.getCandidates(getFieldCell(field, { x: 0, y: 0 }))).toEqual([1, 2]);
    });

    it('should return a snapshot without the eliminated candidates', () => {
        expect.assertions(3);

        const field = Sudoku.fromString(
            '.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize),
            defaultSudokuConfig
        ).Field;
        const context = CandidateContext.fromCandidateMap(defaultSudokuConfig, field, {
            [getCellKey(getFieldCell(field, { x: 0, y: 0 }))]: [1, 2, 3],
            [getCellKey(getFieldCell(field, { x: 1, y: 0 }))]: [1, 2]
        });
        const reducedContext = context.withEliminations([
            { cell: getFieldCell(field, { x: 0, y: 0 }), value: 2 },
            { cell: getFieldCell(field, { x: 0, y: 0 }), value: 3 }
        ]);

        expect(reducedContext.getCandidates(getFieldCell(field, { x: 0, y: 0 }))).toEqual([1]);
        expect(reducedContext.getCandidates(getFieldCell(field, { x: 1, y: 0 }))).toEqual([1, 2]);
        expect(context.getCandidates(getFieldCell(field, { x: 0, y: 0 }))).toEqual([1, 2, 3]);
    });

    it('should keep its cells when the sudoku is played on', () => {
        const sudoku = Sudoku.fromString('53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79');
        const blankCell = getFieldCell(sudoku.Field, { x: 2, y: 0 });
        const context = CandidateContext.fromSudoku(sudoku);

        sudoku.setCellValue({ ...blankCell, value: sudoku.getCorrectValue(blankCell) });

        expect(context.getRowCells(blankCell.y)[blankCell.x]?.value).toBe(sudoku.Config.blankCellValue);
    });

    it('should place a value and prune the peer candidates', () => {
        expect.assertions(5);

        const field = Sudoku.fromString(
            '.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize),
            defaultSudokuConfig
        ).Field;
        const context = CandidateContext.fromCandidateMap(defaultSudokuConfig, field, {
            [getCellKey(getFieldCell(field, { x: 0, y: 0 }))]: [1, 2, 3],
            [getCellKey(getFieldCell(field, { x: 1, y: 0 }))]: [1, 2],
            [getCellKey(getFieldCell(field, { x: 4, y: 4 }))]: [1, 5]
        });
        const placedContext = context.withPlacement(getFieldCell(field, { x: 0, y: 0 }), 1);

        expect(placedContext.getCandidates(getFieldCell(field, { x: 0, y: 0 }))).toEqual([]);
        expect(placedContext.getCandidates(getFieldCell(field, { x: 1, y: 0 }))).toEqual([2]);
        expect(placedContext.getCandidates(getFieldCell(field, { x: 4, y: 4 }))).toEqual([1, 5]);
        expect(placedContext.getRowCells(0)[0]?.value).toBe(1);
        expect(context.getRowCells(0)[0]?.value).toBe(defaultSudokuConfig.blankCellValue);
    });

    it('should skip a batch placement outside the board', () => {
        expect.assertions(1);

        const { fieldSize } = defaultSudokuConfig;
        const field = Sudoku.fromString('.'.repeat(fieldSize * fieldSize), defaultSudokuConfig).Field;
        const cell = { ...getFieldCell(field, { x: 2, y: 0 }), y: -1 };
        const context = CandidateContext.fromCandidateMap(defaultSudokuConfig, field, {});

        expect(context.withPlacements([{ cell, value: 5 }], new Uint16Array(fieldSize * fieldSize)).getCells()).toEqual(field.flat());
    });

    it('should report contradictions and solved boards', () => {
        expect.assertions(4);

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
        const context = CandidateContext.fromSudoku(sudoku);
        const blankCell = getFieldCell(sudoku.Field, { x: 8, y: 0 });
        const emptiedContext = context.withEliminations(context.getCandidates(blankCell).map(value => ({ cell: blankCell, value })));

        expect(context.hasContradiction()).toBe(false);
        expect(context.isSolved()).toBe(false);
        expect(emptiedContext.hasContradiction()).toBe(true);
        expect(CandidateContext.fromCandidateMap(defaultSudokuConfig, sudoku.FullField).isSolved()).toBe(true);
    });

    it('should return row column and group cells', () => {
        expect.assertions(3);

        const field = Sudoku.fromString(
            '.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize),
            defaultSudokuConfig
        ).Field;
        const context = CandidateContext.fromCandidateMap(defaultSudokuConfig, field);

        expect(context.getRowCells(1).map(getCellKey)).toEqual(['1:0', '1:1', '1:2', '1:3', '1:4', '1:5', '1:6', '1:7', '1:8']);
        expect(context.getColumnCells(2).map(getCellKey)).toEqual(['0:2', '1:2', '2:2', '3:2', '4:2', '5:2', '6:2', '7:2', '8:2']);
        expect(context.getGroupCells(getFieldCell(field, { x: 4, y: 4 })).map(getCellKey)).toEqual([
            '3:3',
            '3:4',
            '3:5',
            '4:3',
            '4:4',
            '4:5',
            '5:3',
            '5:4',
            '5:5'
        ]);
    });

    it('should return unique peers without the source cell', () => {
        expect.assertions(3);

        const field = Sudoku.fromString(
            '.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize),
            defaultSudokuConfig
        ).Field;
        const context = CandidateContext.fromCandidateMap(defaultSudokuConfig, field);
        const peers = context.getPeers(getFieldCell(field, { x: 0, y: 0 }));
        const peerKeys = peers.map(getCellKey);

        expect(peers).toHaveLength(20);
        expect(peerKeys).toContain('0:1');
        expect(peerKeys).not.toContain('0:0');
    });

    it('should return common peers for multiple cells', () => {
        expect.assertions(3);

        const field = Sudoku.fromString(
            '.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize),
            defaultSudokuConfig
        ).Field;
        const context = CandidateContext.fromCandidateMap(defaultSudokuConfig, field);
        const commonPeers = context.getCommonPeers([getFieldCell(field, { x: 0, y: 0 }), getFieldCell(field, { x: 1, y: 1 })]);
        const commonPeerKeys = commonPeers.map(getCellKey);

        expect(commonPeerKeys).toContain('0:1');
        expect(commonPeerKeys).toContain('1:0');
        expect(commonPeerKeys).not.toContain('0:0');
    });

    it('should return empty collections for cells outside the cached board', () => {
        expect.assertions(3);

        const field = Sudoku.fromString(
            '.'.repeat(defaultSudokuConfig.fieldSize * defaultSudokuConfig.fieldSize),
            defaultSudokuConfig
        ).Field;
        const context = CandidateContext.fromCandidateMap(defaultSudokuConfig, field);
        const unknownCell = { ...getFieldCell(field, { x: 0, y: 0 }), x: 99, y: 99, group: 99 };

        expect(context.getGroupCells(unknownCell)).toEqual([]);
        expect(context.getPeers(unknownCell)).toEqual([]);
        expect(context.getCommonPeers([])).toEqual([]);
    });
});

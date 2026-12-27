import { describe, expect, it } from 'bun:test';

import { collectSolverConformanceFailures } from '@suuudokuuu/solver-core/testing';

import { DLXSolver } from '../../src/dlx/class/dlx-solver.class.ts';

describe('DLXSolver', () => {
    it('passes the shared solver conformance cases on the same reusable instance', () => {
        expect(collectSolverConformanceFailures(new DLXSolver())).toEqual([]);
    });
});

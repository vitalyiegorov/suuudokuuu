import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../enums/solution-technique.enum';
import { applyTechniqueStep } from '../../utils/apply-technique-step.util';
import { canSee } from '../../utils/can-see.util';
import { wasContextSearchCapped } from '../../utils/context-scan-state.util';
import { createTechniqueStrategies } from '../../utils/create-technique-strategies.util';
import { findProgressingStep } from '../../utils/find-progressing-step.util';
import { isForcedPlacement } from '../../utils/is-forced-placement.util';
import { isSameCell } from '../../utils/is-same-cell.util';
import { CandidateContext } from '../candidate-context/candidate-context';
import { SinglesRunner } from '../singles-runner/singles-runner';

import type { LogicalSolveResultInterface } from '../../interfaces/logical-solve-result.interface';
import type { MoveClassificationInterface } from '../../interfaces/move-classification.interface';
import type { TechniqueResultInterface } from '../../interfaces/technique-result.interface';
import type { TechniqueSearchTargetInterface } from '../../interfaces/technique-search-target.interface';
import type { TechniqueStrategyInterface } from '../../interfaces/technique-strategy.interface';
import type { LogicalSolveOutcomeType } from '../../types/logical-solve-outcome.type';
import type { CellInterface, Sudoku } from '@suuudokuuu/generator';

const singleTechniques = [SolutionTechniqueEnum.FullHouse, SolutionTechniqueEnum.NakedSingle, SolutionTechniqueEnum.HiddenSingle];

const getLeadingSingles = (strategies: readonly TechniqueStrategyInterface[]): SolutionTechniqueEnum[] => {
    const firstHarderPosition = strategies.findIndex(strategy => !singleTechniques.includes(strategy.technique));

    return strategies.slice(0, firstHarderPosition === -1 ? strategies.length : firstHarderPosition).map(strategy => strategy.technique);
};

export class TechniqueManager {
    private readonly strategies: TechniqueStrategyInterface[];

    constructor(
        private readonly sudoku: Sudoku,
        strategies: TechniqueStrategyInterface[] = createTechniqueStrategies()
    ) {
        this.strategies = strategies;
    }

    findNextStep(): TechniqueResultInterface | null {
        const context = CandidateContext.fromSudoku(this.sudoku);

        for (const strategy of this.strategies) {
            const [result] = strategy.find(context);

            if (isDefined(result)) {
                return result;
            }
        }

        const [blankCell] = context.getBlankCells();

        return isDefined(blankCell) ? this.createGuessResult(blankCell) : null;
    }

    solveLogically(
        techniqueOrder?: readonly SolutionTechniqueEnum[],
        initialContext: CandidateContext = CandidateContext.fromSudoku(this.sudoku)
    ): LogicalSolveResultInterface {
        const orderedStrategies = this.getOrderedStrategies(techniqueOrder);
        const steps: TechniqueResultInterface[] = [];
        const stepLimit = this.getStepLimit();

        let context = initialContext;
        let step = findProgressingStep(context, orderedStrategies);
        let wasSearchCapped = wasContextSearchCapped(context);

        while (isDefined(step) && steps.length < stepLimit) {
            steps.push(step);
            context = applyTechniqueStep(context, step);
            step = findProgressingStep(context, orderedStrategies);
            wasSearchCapped ||= wasContextSearchCapped(context);
        }

        return { outcome: this.getSolveOutcome(context), steps, wasSearchCapped };
    }

    solveWithBareSingles(techniqueOrder?: readonly SolutionTechniqueEnum[]): LogicalSolveResultInterface {
        const orderedStrategies = this.getOrderedStrategies(techniqueOrder);
        const leadingSingles = getLeadingSingles(orderedStrategies);
        const harderStrategies = orderedStrategies.slice(leadingSingles.length);
        const steps: TechniqueResultInterface[] = [];

        let context = this.playSingles(CandidateContext.fromSudoku(this.sudoku), leadingSingles, steps);
        let step = findProgressingStep(context, harderStrategies);
        let wasSearchCapped = wasContextSearchCapped(context);

        while (isDefined(step)) {
            steps.push(step);
            context = this.playSingles(applyTechniqueStep(context, step), leadingSingles, steps);
            step = findProgressingStep(context, harderStrategies);
            wasSearchCapped ||= wasContextSearchCapped(context);
        }

        return { outcome: this.getSolveOutcome(context), steps, wasSearchCapped };
    }

    identifyMove(cell: CellInterface, techniqueOrder?: readonly SolutionTechniqueEnum[]): MoveClassificationInterface {
        const context = CandidateContext.fromSudoku(this.sudoku);
        const orderedStrategies = this.getOrderedStrategies(techniqueOrder);
        const targetValue = this.getTargetValue(cell);
        const technique =
            this.findTechnique(context, orderedStrategies, { cell, value: targetValue, intent: 'direct' }) ??
            this.findIndirectTechnique(context, orderedStrategies, cell, targetValue);

        return { technique: technique ?? SolutionTechniqueEnum.Guess, value: targetValue };
    }

    private playSingles(
        context: CandidateContext,
        leadingSingles: readonly SolutionTechniqueEnum[],
        steps: TechniqueResultInterface[]
    ): CandidateContext {
        const singlesRunner = new SinglesRunner(context, leadingSingles);

        steps.push(...singlesRunner.run());

        return singlesRunner.getContext();
    }

    private getOrderedStrategies(techniqueOrder?: readonly SolutionTechniqueEnum[]): TechniqueStrategyInterface[] {
        if (!isDefined(techniqueOrder)) {
            return this.strategies;
        }

        return techniqueOrder.map(technique => this.strategies.find(strategy => strategy.technique === technique)).filter(isDefined);
    }

    private getStepLimit(): number {
        const { fieldSize } = this.sudoku.Config;

        return fieldSize * fieldSize * (fieldSize + 1);
    }

    private getSolveOutcome(context: CandidateContext): LogicalSolveOutcomeType {
        if (context.hasContradiction()) {
            return 'contradiction';
        }

        return context.isSolved() ? 'solved' : 'stuck';
    }

    private createGuessResult(cell: CellInterface): TechniqueResultInterface {
        return {
            technique: SolutionTechniqueEnum.Guess,
            cell,
            value: this.sudoku.getCorrectValue(cell),
            kind: 'guess',
            eliminations: [],
            reasonCells: [cell]
        };
    }

    private findTechnique(
        context: CandidateContext,
        strategies: TechniqueStrategyInterface[],
        target: TechniqueSearchTargetInterface
    ): SolutionTechniqueEnum | null {
        for (const strategy of strategies) {
            const result = strategy
                .find(context, target)
                .find(candidate =>
                    target.intent === 'direct'
                        ? this.isDirectResult(context, candidate, target.cell, target.value)
                        : this.isEnablingResult(context, candidate, target.cell, target.value)
                );

            if (isDefined(result)) {
                return result.technique;
            }
        }

        return null;
    }

    private findIndirectTechnique(
        context: CandidateContext,
        strategies: TechniqueStrategyInterface[],
        cell: CellInterface,
        value: number
    ): SolutionTechniqueEnum | null {
        if (isForcedPlacement(context, cell, value)) {
            return null;
        }

        return (
            this.findTechnique(context, strategies, { cell, value, intent: 'enabling' }) ??
            this.findComposedTechnique(context, strategies, cell, value)
        );
    }

    private isEnablingResult(context: CandidateContext, result: TechniqueResultInterface, cell: CellInterface, value: number): boolean {
        const clearsPeerCandidate = result.eliminations.some(elimination => elimination.value === value && canSee(elimination.cell, cell));

        return clearsPeerCandidate && isForcedPlacement(context.withEliminations(result.eliminations), cell, value);
    }

    private findComposedTechnique(
        context: CandidateContext,
        orderedStrategies: TechniqueStrategyInterface[],
        cell: CellInterface,
        value: number
    ): SolutionTechniqueEnum | null {
        let composedContext = context;
        let hardestStrategyIndex = -1;

        for (let stepCount = 0; stepCount < this.getStepLimit(); stepCount += 1) {
            const step = findProgressingStep(composedContext, orderedStrategies);

            if (!isDefined(step)) {
                return null;
            }

            hardestStrategyIndex = Math.max(
                hardestStrategyIndex,
                orderedStrategies.findIndex(strategy => strategy.technique === step.technique)
            );
            composedContext = applyTechniqueStep(composedContext, step);

            const isPlayedByThisStep = step.kind === 'placement' && isSameCell(step.cell, cell) && step.value === value;

            if (isPlayedByThisStep || isForcedPlacement(composedContext, cell, value)) {
                return orderedStrategies[hardestStrategyIndex]?.technique ?? null;
            }
        }

        return null;
    }

    private getTargetValue(cell: CellInterface): number {
        return cell.value === this.sudoku.Config.blankCellValue ? this.sudoku.getCorrectValue(cell) : cell.value;
    }

    private isDirectResult(context: CandidateContext, result: TechniqueResultInterface, cell: CellInterface, value: number): boolean {
        if (result.kind === 'placement') {
            return isSameCell(result.cell, cell) && result.value === value;
        }

        const targetsCell = result.eliminations.some(elimination => isSameCell(elimination.cell, cell));

        if (!targetsCell) {
            return false;
        }

        const remainingCandidates = context
            .getCandidates(cell)
            .filter(
                candidate => !result.eliminations.some(elimination => isSameCell(elimination.cell, cell) && elimination.value === candidate)
            );
        const [remainingValue] = remainingCandidates;

        return remainingCandidates.length === 1 && remainingValue === value;
    }
}

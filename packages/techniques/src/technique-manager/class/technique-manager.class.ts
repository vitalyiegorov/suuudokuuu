import { isDefined } from '@rnw-community/shared';

import { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { canSee } from '../../@generic/util/can-see.util.ts';
import { isSameCell } from '../../@generic/util/is-same-cell.util.ts';
import { applyTechniqueStep } from '../util/apply-technique-step.util.ts';
import { createTechniqueStrategies } from '../util/create-technique-strategies.util.ts';
import { findProgressingStep } from '../util/find-progressing-step.util.ts';
import { isForcedPlacement } from '../util/is-forced-placement.util.ts';

import { SinglesRunner } from './singles-runner.class.ts';

import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface.ts';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';
import type { LogicalSolveResultInterface } from '../interface/logical-solve-result.interface.ts';
import type { MoveClassificationInterface } from '../interface/move-classification.interface.ts';
import type { LogicalSolveOutcomeType } from '../type/logical-solve-outcome.type.ts';
import type { CellInterface, Sudoku } from '@suuudokuuu/generator';

const getLeadingSingles = (strategies: readonly TechniqueStrategyInterface[]): SolutionTechniqueEnum[] => {
    const firstHarderPosition = strategies.findIndex(strategy => !SinglesRunner.canPlay(strategy.technique));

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
        let wasSearchCapped = context.isSearchCapped;

        while (isDefined(step) && steps.length < stepLimit) {
            steps.push(step);
            context = applyTechniqueStep(context, step);
            step = findProgressingStep(context, orderedStrategies);
            wasSearchCapped ||= context.isSearchCapped;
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
        let wasSearchCapped = context.isSearchCapped;

        while (isDefined(step)) {
            steps.push(step);
            context = this.playSingles(applyTechniqueStep(context, step), leadingSingles, steps);
            step = findProgressingStep(context, harderStrategies);
            wasSearchCapped ||= context.isSearchCapped;
        }

        return { outcome: this.getSolveOutcome(context), steps, wasSearchCapped };
    }

    identifyMove(cell: CellInterface, techniqueOrder?: readonly SolutionTechniqueEnum[]): MoveClassificationInterface {
        const context = CandidateContext.fromSudoku(this.sudoku);
        const orderedStrategies = this.getOrderedStrategies(techniqueOrder);
        const target: TechniqueSearchTargetInterface = { cell, value: this.getTargetValue(cell), intent: 'direct' };
        const technique =
            this.findTechnique(context, orderedStrategies, target) ?? this.findIndirectTechnique(context, orderedStrategies, target);

        return { technique: technique ?? SolutionTechniqueEnum.Guess, value: target.value };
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
                        ? this.isDirectResult(context, candidate, target)
                        : this.isEnablingResult(context, candidate, target)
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
        target: TechniqueSearchTargetInterface
    ): SolutionTechniqueEnum | null {
        if (isForcedPlacement(context, target.cell, target.value)) {
            return null;
        }

        return (
            this.findTechnique(context, strategies, { ...target, intent: 'enabling' }) ??
            this.findComposedTechnique(context, strategies, target)
        );
    }

    private isEnablingResult(
        context: CandidateContext,
        result: TechniqueResultInterface,
        { cell, value }: TechniqueSearchTargetInterface
    ): boolean {
        const clearsPeerCandidate = result.eliminations.some(elimination => elimination.value === value && canSee(elimination.cell, cell));

        return clearsPeerCandidate && isForcedPlacement(context.withEliminations(result.eliminations), cell, value);
    }

    private findComposedTechnique(
        context: CandidateContext,
        orderedStrategies: TechniqueStrategyInterface[],
        { cell, value }: TechniqueSearchTargetInterface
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

    private isDirectResult(
        context: CandidateContext,
        result: TechniqueResultInterface,
        { cell, value }: TechniqueSearchTargetInterface
    ): boolean {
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

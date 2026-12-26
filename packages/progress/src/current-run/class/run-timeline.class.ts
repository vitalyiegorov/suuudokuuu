import { TimelineEventKindEnum } from '@suuudokuuu/encoder';
import { defaultSudokuConfig, getCellKey } from '@suuudokuuu/generator';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import { isNotUndefined, isUndefined } from 'effect/Predicate';

import { SudokuScoring } from '../../scoring/class/sudoku-scoring.class.ts';
import { defaultScoringConfig } from '../../scoring/constant/default-scoring-config.constant.ts';

import type { PlayerStatsType } from '../../player-stats/type/player-stats.type.ts';
import type { CurrentRunType } from '../type/current-run.type.ts';
import type { TimelineEventType } from '../type/timeline-event.type.ts';
import type { CellInterface, ScoredCellsInterface } from '@suuudokuuu/generator';

type TechniqueUsageCountsType = PlayerStatsType['techniqueUsageCounts'];
type CellTimelineEventType = CurrentRunType['undoneMoves'][number];
type FieldStateType = Pick<CurrentRunType, 'candidates' | 'eliminatedCandidates' | 'sudokuString'>;
type TimelineMarkerKindType = Exclude<
    TimelineEventType['kind'],
    TimelineEventKindEnum.Cell | TimelineEventKindEnum.Mistake | TimelineEventKindEnum.Pencil
>;

const MAX_TIMELINE_TIMESTAMP = 65_535;

const scoring = new SudokuScoring(defaultScoringConfig);

const getCellIndex = (cell: Pick<CellInterface, 'x' | 'y'>): number => cell.y * defaultSudokuConfig.fieldSize + cell.x;

const isCellEvent = (event: TimelineEventType): event is CellTimelineEventType => event.kind === TimelineEventKindEnum.Cell;

const applyTechniqueUsageDelta = (
    counts: TechniqueUsageCountsType,
    { technique, hinted }: Pick<CellTimelineEventType, 'hinted' | 'technique'>,
    delta: number
) => {
    if (isUndefined(technique) || hinted === true) {
        return counts;
    }

    const nextCount = (counts[technique] ?? 0) + delta;
    const nextCounts = { ...counts, [technique]: nextCount };

    if (nextCount <= 0) {
        Reflect.deleteProperty(nextCounts, technique);
    }

    return nextCounts;
};

export class RunTimeline {
    constructor(private readonly run: CurrentRunType) {}

    markAway(): CurrentRunType {
        return this.isAway() ? this.run : this.addMarker(TimelineEventKindEnum.Away);
    }

    markReturn(): CurrentRunType {
        if (!this.isAway()) {
            return this.run;
        }

        if (this.getTimestampDelta() === 0) {
            return { ...this.run, timelineEvents: this.run.timelineEvents.slice(0, -1) };
        }

        return this.addMarker(TimelineEventKindEnum.Return);
    }

    markScreenshot(): CurrentRunType {
        return this.addMarker(TimelineEventKindEnum.Screenshot);
    }

    addMove({
        sudokuString,
        candidates,
        eliminatedCandidates,
        correctCell,
        scoredCells,
        hintTechnique
    }: FieldStateType & {
        correctCell: CellInterface;
        scoredCells: ScoredCellsInterface;
        hintTechnique?: SolutionTechniqueEnum;
    }): CurrentRunType {
        const { difficulty, mistakes, elapsedTime, maxMistakes } = this.run;
        const score = scoring.calculate({ scoredCells, difficulty, mistakes, elapsedTime, maxMistakes });
        const cellEvent = {
            kind: TimelineEventKindEnum.Cell,
            cellIndex: getCellIndex(correctCell),
            value: correctCell.value,
            ts: this.getTimestampDelta(),
            score,
            ...(isNotUndefined(hintTechnique) && { technique: hintTechnique, hinted: true })
        } as const;

        return {
            ...this.run,
            sudokuString,
            candidates,
            eliminatedCandidates,
            score: this.run.score + score,
            undoneMoves: [],
            timelineEvents: [...this.run.timelineEvents, cellEvent]
        };
    }

    addMistake(cell: CellInterface): CurrentRunType {
        const mistakeEvent = {
            kind: TimelineEventKindEnum.Mistake,
            cellIndex: getCellIndex(cell),
            value: cell.value,
            ts: this.getTimestampDelta()
        } as const;

        return { ...this.run, mistakes: this.run.mistakes + 1, timelineEvents: [...this.run.timelineEvents, mistakeEvent] };
    }

    classifyMove(
        counts: TechniqueUsageCountsType,
        { cell, technique }: { cell: CellInterface; technique: SolutionTechniqueEnum }
    ): [CurrentRunType, TechniqueUsageCountsType] {
        const cellIndex = getCellIndex(cell);
        const cellEvent = this.run.timelineEvents
            .filter(isCellEvent)
            .findLast(event => event.cellIndex === cellIndex && event.value === cell.value);

        if (isUndefined(cellEvent) || isNotUndefined(cellEvent.technique)) {
            return [this.run, counts];
        }

        const timelineEvents = this.run.timelineEvents.map(event => (event === cellEvent ? { ...cellEvent, technique } : event));

        return [{ ...this.run, timelineEvents }, applyTechniqueUsageDelta(counts, { technique }, 1)];
    }

    undoMove(counts: TechniqueUsageCountsType, fieldState: FieldStateType): [CurrentRunType, TechniqueUsageCountsType] {
        const nextRun = { ...this.run, ...fieldState };
        const undoneMove = this.run.timelineEvents.findLast(isCellEvent);

        if (this.run.sudokuString === fieldState.sudokuString || isUndefined(undoneMove)) {
            return [nextRun, counts];
        }

        const undoneIndex = this.run.timelineEvents.lastIndexOf(undoneMove);
        const timelineEvents = this.run.timelineEvents
            .map((event, index) => (index === undoneIndex + 1 ? { ...event, ts: event.ts + undoneMove.ts } : event))
            .filter(event => event !== undoneMove);
        const score = Math.max(this.run.score - (undoneMove.score ?? 0) - scoring.calculateUndoPenalty(this.run), 0);

        return [
            { ...nextRun, timelineEvents, score, undoneMoves: [...this.run.undoneMoves, undoneMove] },
            applyTechniqueUsageDelta(counts, undoneMove, -1)
        ];
    }

    redoMove(counts: TechniqueUsageCountsType, fieldState: FieldStateType): [CurrentRunType, TechniqueUsageCountsType] {
        const nextRun = { ...this.run, ...fieldState };
        const redoneMove = this.run.undoneMoves.at(-1);

        if (this.run.sudokuString === fieldState.sudokuString || isUndefined(redoneMove)) {
            return [nextRun, counts];
        }

        const timelineEvents = [...this.run.timelineEvents, { ...redoneMove, ts: this.getTimestampDelta() }];

        return [
            {
                ...nextRun,
                timelineEvents,
                undoneMoves: this.run.undoneMoves.slice(0, -1),
                score: this.run.score + (redoneMove.score ?? 0)
            },
            applyTechniqueUsageDelta(counts, redoneMove, 1)
        ];
    }

    chargeHintLevel(): CurrentRunType {
        return { ...this.run, score: Math.max(this.run.score - scoring.calculateHintPenalty(this.run), 0) };
    }

    openHint(technique: SolutionTechniqueEnum): CurrentRunType {
        const run = technique === SolutionTechniqueEnum.Guess ? this.run : this.chargeHintLevel();

        return new RunTimeline(run).addMarker(TimelineEventKindEnum.Hint);
    }

    applyHint(eliminations: readonly { cell: CellInterface; value: number }[]): CurrentRunType {
        const candidates = { ...this.run.candidates };
        const eliminatedCandidates = { ...this.run.eliminatedCandidates };

        eliminations.forEach(({ cell, value }) => {
            const key = getCellKey(cell);
            const cellCandidates = candidates[key];

            eliminatedCandidates[key] = [...new Set([...(eliminatedCandidates[key] ?? []), value])];

            if (isNotUndefined(cellCandidates)) {
                candidates[key] = cellCandidates.filter(candidate => candidate !== value);
            }
        });

        return { ...this.chargeHintLevel(), undoneMoves: [], candidates, eliminatedCandidates };
    }

    toggleAutoCandidates(inputState: Pick<CurrentRunType, 'inputMode' | 'showAutoCandidates'>): CurrentRunType {
        const hasRecordedAssist = this.run.timelineEvents.some(event => event.kind === TimelineEventKindEnum.AutoCandidates);
        const nextRun =
            inputState.showAutoCandidates && !hasRecordedAssist ? this.addMarker(TimelineEventKindEnum.AutoCandidates) : this.run;

        return { ...nextRun, ...inputState };
    }

    toggleCellCandidate({ candidates, cell }: Pick<CurrentRunType, 'candidates'> & { cell: CellInterface }): CurrentRunType {
        const pencilEvent = {
            kind: TimelineEventKindEnum.Pencil,
            cellIndex: getCellIndex(cell),
            value: cell.value,
            ts: this.getTimestampDelta()
        } as const;

        return {
            ...this.run,
            candidates,
            undoneMoves: [],
            timelineEvents: this.run.isChallengeRun ? [...this.run.timelineEvents, pencilEvent] : this.run.timelineEvents
        };
    }

    private isAway(): boolean {
        return this.run.timelineEvents.at(-1)?.kind === TimelineEventKindEnum.Away;
    }

    private getTimestampDelta(): number {
        const cumulativeTime = this.run.timelineEvents.reduce((total, event) => total + event.ts, 0);

        return Math.min(Math.max(this.run.elapsedTime - cumulativeTime, 0), MAX_TIMELINE_TIMESTAMP);
    }

    private addMarker(kind: TimelineMarkerKindType): CurrentRunType {
        return { ...this.run, timelineEvents: [...this.run.timelineEvents, { kind, ts: this.getTimestampDelta() }] };
    }
}

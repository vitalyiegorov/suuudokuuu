import { TimelineEventKindEnum } from '@suuudokuuu/encoder';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { getRunTechniqueEvents } from '../../challenge/util/get-run-technique-events.util.ts';
import { decodeSharedGameState } from '../../game/util/decode-shared-game-state.util.ts';

import { getReplayTimeline } from './get-replay-timeline.util.ts';
import { historyGetTechniqueUsageList } from './history-get-technique-usage-list.util.ts';

import type { CompletedGameSummaryInterface } from '../interface/completed-game-summary.interface.ts';

const CompletedGameTechniqueSummaryLimit = 3;

export const getCompletedGameTechniqueSummary = (encodedState: string): CompletedGameSummaryInterface => {
    const { gameState } = decodeSharedGameState(encodedState);
    const timeline = getReplayTimeline(gameState);
    const hintedTechniques = timeline.events.flatMap(event =>
        event.kind === TimelineEventKindEnum.Cell && event.hinted === true ? [event.technique] : []
    );
    const revealCount = hintedTechniques.filter(technique => technique === SolutionTechniqueEnum.Guess).length;
    const hintMarkerCount = gameState.timelineEvents.filter(event => event.kind === TimelineEventKindEnum.Hint).length;
    const usageCounts: Partial<Record<SolutionTechniqueEnum, number>> = {};

    for (const event of getRunTechniqueEvents(timeline.events, timeline.givens)) {
        usageCounts[event.technique] = (usageCounts[event.technique] ?? 0) + 1;
    }

    return {
        techniqueUsageList: historyGetTechniqueUsageList(usageCounts).slice(0, CompletedGameTechniqueSummaryLimit),
        hintCount: Math.max(hintMarkerCount, hintedTechniques.length) - revealCount,
        revealCount
    };
};

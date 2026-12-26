import { isDefined } from '@rnw-community/shared';

import { getTierTechniqueReports } from './get-tier-technique-reports.util.ts';

import type { RatedDifficultyType } from '../../difficulty/type/rated-difficulty.type.ts';
import type { TierTechniqueReportInterface } from '../interface/tier-technique-report.interface.ts';

export const getTierTechniqueReport = (difficulty: RatedDifficultyType): TierTechniqueReportInterface => {
    const report = getTierTechniqueReports().find(tierReport => tierReport.difficulty === difficulty);

    if (!isDefined(report)) {
        throw new Error(`No generated technique report for the ${difficulty} tier`);
    }

    return report;
};

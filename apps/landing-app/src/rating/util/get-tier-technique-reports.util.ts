import { TIER_TECHNIQUE_REPORTS } from '../constant/tier-technique-reports.constant.ts';

import type { TierTechniqueReportInterface } from '../interface/tier-technique-report.interface.ts';

export const getTierTechniqueReports = (): TierTechniqueReportInterface[] => TIER_TECHNIQUE_REPORTS;

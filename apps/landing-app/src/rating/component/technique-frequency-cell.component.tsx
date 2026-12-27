import { getTechniqueUsage } from '../util/get-technique-usage.util.ts';

import type { TierTechniqueReportInterface } from '../interface/tier-technique-report.interface.ts';
import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

interface Props {
    report: TierTechniqueReportInterface;
    technique: SolutionTechniqueEnum;
}

export const TechniqueFrequencyCell = ({ report, technique }: Props) => {
    const puzzleCount = getTechniqueUsage(report, technique);
    const content = puzzleCount === 0 ? '—' : puzzleCount;

    return <td>{content}</td>;
};

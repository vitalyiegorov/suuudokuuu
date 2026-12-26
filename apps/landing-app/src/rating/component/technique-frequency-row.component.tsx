import { TechniqueLink } from '../../technique/component/technique-link.component.tsx';

import { TechniqueFrequencyCell } from './technique-frequency-cell.component.tsx';

import type { TierTechniqueReportInterface } from '../interface/tier-technique-report.interface.ts';
import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

interface Props {
    technique: SolutionTechniqueEnum;
    reports: TierTechniqueReportInterface[];
}

export const TechniqueFrequencyRow = ({ reports, technique }: Props) => (
    <tr>
        <th scope="row">
            <TechniqueLink technique={technique} />
        </th>
        {reports.map(report => (
            <TechniqueFrequencyCell key={report.difficulty} report={report} technique={technique} />
        ))}
    </tr>
);

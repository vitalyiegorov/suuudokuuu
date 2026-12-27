import { DIFFICULTY_NAMES } from '../../difficulty/constant/difficulty-names.constant.ts';
import { TECHNIQUE_LADDER } from '../constant/technique-ladder.constant.ts';
import { TIER_TECHNIQUE_REPORTS } from '../constant/tier-technique-reports.constant.ts';
import { getTechniqueUsage } from '../util/get-technique-usage.util.ts';

import { TechniqueFrequencyRow } from './technique-frequency-row.component.tsx';

import type { ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

export const TechniqueFrequencyTable = ({ children }: Props) => {
    const techniques = TECHNIQUE_LADDER.filter(technique =>
        TIER_TECHNIQUE_REPORTS.some(report => getTechniqueUsage(report, technique) > 0)
    );

    return (
        <div className="data-table__scroll">
            <table className="data-table">
                <caption className="data-table__caption">{children}</caption>
                <thead>
                    <tr>
                        <th scope="col">Technique</th>
                        {TIER_TECHNIQUE_REPORTS.map(report => (
                            <th key={report.difficulty} scope="col">
                                {DIFFICULTY_NAMES[report.difficulty]}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {techniques.map(technique => (
                        <TechniqueFrequencyRow key={technique} reports={TIER_TECHNIQUE_REPORTS} technique={technique} />
                    ))}
                </tbody>
            </table>
        </div>
    );
};

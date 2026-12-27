import Link from 'next/link';

import { DIFFICULTY_NAMES } from '../../difficulty/constant/difficulty-names.constant.ts';
import { DIFFICULTY_PAGE_PATHS } from '../../difficulty/constant/difficulty-page-paths.constant.ts';
import { TechniqueLink } from '../../technique/component/technique-link.component.tsx';
import { formatSeRatingRange } from '../util/format-se-rating-range.util.ts';

import { TierBandRequirement } from './tier-band-requirement.component.tsx';

import type { TierTechniqueReportInterface } from '../interface/tier-technique-report.interface.ts';

interface Props {
    readonly report: TierTechniqueReportInterface;
}

export const TierLadderRow = ({ report }: Props) => {
    const clueCountText =
        report.highestClueCount > report.clueCount ? `${report.clueCount}–${report.highestClueCount}` : String(report.clueCount);

    return (
        <tr>
            <th scope="row">
                <Link href={DIFFICULTY_PAGE_PATHS[report.difficulty]}>{DIFFICULTY_NAMES[report.difficulty]}</Link>
            </th>
            <td>{clueCountText}</td>
            <td>
                <TierBandRequirement report={report} />
            </td>
            <td>{formatSeRatingRange(report)}</td>
            <td>
                {report.singlesOnlyPuzzleCount} of {report.sampleSize}
            </td>
            <td>
                <TechniqueLink technique={report.typicalHardestTechnique} />
            </td>
            <td>
                <TechniqueLink technique={report.hardestTechniqueReached} />
            </td>
            <td>
                {report.beyondLadderPuzzleCount} of {report.sampleSize}
            </td>
        </tr>
    );
};

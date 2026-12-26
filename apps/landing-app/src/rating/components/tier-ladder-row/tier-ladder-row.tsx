import Link from 'next/link';

import { DIFFICULTY_NAMES } from '../../../difficulty/constants/difficulty-name.constant.ts';
import { DIFFICULTY_PAGE_PATHS } from '../../../difficulty/constants/difficulty-page-path.constant.ts';
import { TechniqueLink } from '../../../techniques/components/technique-link/technique-link.tsx';
import { formatSeRatingRange } from '../../utils/format-se-rating-range.util.ts';
import { TierBandRequirement } from '../tier-band-requirement/tier-band-requirement.tsx';

import type { TierTechniqueReportInterface } from '../../interfaces/tier-technique-report.interface.ts';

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

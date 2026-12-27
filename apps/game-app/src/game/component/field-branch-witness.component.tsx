import { use } from 'react';
import { Circle, Rect } from 'react-native-svg';

import { isDefined } from '@rnw-community/shared';

import { ThemeContext } from '../../theme/context/theme.context.ts';
import { HintVisibleLinkCountConstant } from '../constant/hint-visible-link-count.constant.ts';
import { FieldWitnessOverlaySelectorsEnum } from '../enum/field-witness-overlay-selectors.enum.ts';
import { gameGetCellCenter } from '../util/game-get-cell-center.util.ts';
import { gameGetWitnessBadgeColors } from '../util/game-get-witness-badge-colors.util.ts';
import { gameGetWitnessBadges } from '../util/game-get-witness-badges.util.ts';

import { FieldWitnessCandidate } from './field-witness-candidate.component.tsx';

import type { StepScriptBranchStepInterface } from '@suuudokuuu/field-core';

const outlineWidthRatio = 0.06;
const outlineMinimumWidth = 2;
const conflictRadiusScale = 1.05;

interface Props {
    readonly step: StepScriptBranchStepInterface;
    readonly cellMargin: number;
    readonly cellSize: number;
    readonly revealedImplicationCount: number;
}

export const FieldBranchWitness = ({ cellMargin, cellSize, revealedImplicationCount, step }: Props) => {
    const { theme } = use(ThemeContext);
    const badgeColors = gameGetWitnessBadgeColors(theme);
    const { assumption } = step.branch;
    const implications = step.branch.implications.slice(
        Math.max(revealedImplicationCount - HintVisibleLinkCountConstant, 0),
        revealedImplicationCount
    );
    const isOutcomeVisible = revealedImplicationCount >= step.branch.implications.length;
    const outlineWidth = Math.max(outlineMinimumWidth, cellSize * outlineWidthRatio);
    const outlineSize = cellSize - outlineWidth;
    const outlineOffset = outlineSize / 2;
    const outlinedCells = [
        { cell: assumption.cell, stroke: badgeColors.fill, testID: FieldWitnessOverlaySelectorsEnum.Assumption },
        ...(isOutcomeVisible ? step.outcomeCells : []).map(cell => ({
            cell,
            stroke: theme.colors.danger,
            testID: FieldWitnessOverlaySelectorsEnum.Outcome
        }))
    ];
    const outcomeCandidates = isOutcomeVisible ? step.outcomeCandidates : [];
    const badges = gameGetWitnessBadges([...implications, assumption, ...outcomeCandidates], cellSize, cellMargin);
    const implicationBadges = badges.slice(0, implications.length);
    const assumptionBadge = badges[implications.length];
    const outcomeBadges = badges.slice(implications.length + 1);

    return (
        <>
            {outlinedCells.map(({ cell, stroke, testID }, index) => {
                const center = gameGetCellCenter(cell, cellSize, cellMargin);
                const originX = center.x - outlineOffset;
                const originY = center.y - outlineOffset;

                return (
                    <Rect
                        fill="none"
                        height={outlineSize}
                        key={`outlined-cell-${index}`}
                        stroke={stroke}
                        strokeWidth={outlineWidth}
                        testID={testID}
                        width={outlineSize}
                        x={originX}
                        y={originY}
                    />
                );
            })}
            {implicationBadges.map((badge, index) => {
                const isNewest = index === implicationBadges.length - 1;
                const fill = isNewest ? badgeColors.fill : theme.colors.surface.raised;
                const textColor = isNewest ? badgeColors.text : theme.colors.text.primary;

                return (
                    <FieldWitnessCandidate
                        badge={badge}
                        cellSize={cellSize}
                        fill={fill}
                        key={`implication-${index}`}
                        textColor={textColor}
                    />
                );
            })}
            {isDefined(assumptionBadge) ? (
                <FieldWitnessCandidate badge={assumptionBadge} cellSize={cellSize} fill={badgeColors.fill} textColor={badgeColors.text} />
            ) : null}
            {outcomeBadges.map((badge, index) => {
                const conflictRadius = badge.radius * conflictRadiusScale;

                return (
                    <Circle
                        cx={badge.x}
                        cy={badge.y}
                        fill="none"
                        key={`outcome-candidate-${index}`}
                        r={conflictRadius}
                        stroke={theme.colors.danger}
                        strokeWidth={outlineWidth}
                        testID={FieldWitnessOverlaySelectorsEnum.Outcome}
                    />
                );
            })}
        </>
    );
};

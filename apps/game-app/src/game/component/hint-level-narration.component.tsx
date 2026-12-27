import { msg, plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { HintLevelEnum, HintRegionKindEnum, StepScriptStepKindEnum } from '@suuudokuuu/field-core';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import { use, useEffect, useRef } from 'react';
import { AccessibilityInfo, ScrollView, type ScrollViewInstance } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { HintStepNarrationSelectorsEnum } from '../enum/hint-step-narration-selectors.enum.ts';
import { HintStepNarrationStyles as styles } from '../style/hint-step-narration.style.ts';
import { gameFindSubset } from '../util/game-find-subset.util.ts';
import { gameGetCellName } from '../util/game-get-cell-name.util.ts';
import { gameGetStepNarration } from '../util/game-get-step-narration.util.ts';

import type { I18n, MessageDescriptor } from '@lingui/core';
import type { HintRegionInterface, StepScriptInterface, StepScriptCandidateInterface, StepScriptStepType } from '@suuudokuuu/field-core';

type UnitPatternNarrationType = (value: number, regionNumber: number) => MessageDescriptor;

const hiddenSinglePatternNarrations: Partial<Record<HintRegionKindEnum, UnitPatternNarrationType>> = {
    [HintRegionKindEnum.ROW]: (value, regionNumber) => msg`In row ${regionNumber}, ${value} fits in only one cell.`,
    [HintRegionKindEnum.COLUMN]: (value, regionNumber) => msg`In column ${regionNumber}, ${value} fits in only one cell.`,
    [HintRegionKindEnum.BOX]: (value, regionNumber) => msg`In box ${regionNumber}, ${value} fits in only one cell.`
};

const fullHousePatternNarrations: Partial<Record<HintRegionKindEnum, UnitPatternNarrationType>> = {
    [HintRegionKindEnum.ROW]: (_value, regionNumber) => msg`Row ${regionNumber} has one empty cell left.`,
    [HintRegionKindEnum.COLUMN]: (_value, regionNumber) => msg`Column ${regionNumber} has one empty cell left.`,
    [HintRegionKindEnum.BOX]: (_value, regionNumber) => msg`Box ${regionNumber} has one empty cell left.`
};

const getSingleCellPatternNarration = (value: number): MessageDescriptor => msg`The highlighted cells leave ${value} only one place.`;

const getPlacementPatternNarration = (
    { cell, value }: StepScriptCandidateInterface,
    technique: SolutionTechniqueEnum,
    hintRegion: HintRegionInterface | null
): MessageDescriptor => {
    const regionKind = hintRegion?.kind ?? HintRegionKindEnum.CELL;
    const regionNumber = hintRegion?.number ?? 0;

    if (technique === SolutionTechniqueEnum.NakedSingle) {
        const cellName = gameGetCellName(cell);

        return msg`${cellName} sees every highlighted digit except one.`;
    }

    if (technique === SolutionTechniqueEnum.HiddenSingle) {
        return (hiddenSinglePatternNarrations[regionKind] ?? getSingleCellPatternNarration)(value, regionNumber);
    }

    if (technique === SolutionTechniqueEnum.FullHouse) {
        return (fullHousePatternNarrations[regionKind] ?? getSingleCellPatternNarration)(value, regionNumber);
    }

    return getSingleCellPatternNarration(value);
};

const gameGetPatternNarration = (
    { steps }: Pick<StepScriptInterface, 'steps'>,
    hintRegion: HintRegionInterface | null,
    i18n: I18n
): MessageDescriptor => {
    const firstStep = steps.at(0);
    const revealStep = steps.find(step => step.kind === StepScriptStepKindEnum.RevealCandidates);
    const placement = revealStep?.narration.placement;

    if (firstStep?.kind === StepScriptStepKindEnum.SHOW_BRANCH) {
        const { cell, value } = firstStep.branch.assumption;
        const cellName = gameGetCellName(cell);

        return firstStep.branchCount > 1
            ? msg`Try each highlighted possibility in turn and follow what it forces.`
            : msg`Assume ${cellName} is ${value} and follow what it forces.`;
    }

    if (!isDefined(revealStep)) {
        return msg`Look at the highlighted cells.`;
    }

    return isDefined(placement)
        ? getPlacementPatternNarration(placement, revealStep.narration.technique, hintRegion)
        : gameGetStepNarration(revealStep, i18n, steps);
};

type RegionNudgeType = (regionNumber: number, subsetSize: number) => MessageDescriptor;

const nakedNudges: Partial<Record<HintRegionKindEnum, RegionNudgeType>> = {
    [HintRegionKindEnum.ROW]: (regionNumber, subsetSize) =>
        msg`Look at row ${regionNumber}: ${plural(subsetSize, { other: '# cells there can hold only the same # digits.' })}`,
    [HintRegionKindEnum.COLUMN]: (regionNumber, subsetSize) =>
        msg`Look at column ${regionNumber}: ${plural(subsetSize, { other: '# cells there can hold only the same # digits.' })}`,
    [HintRegionKindEnum.BOX]: (regionNumber, subsetSize) =>
        msg`Look at box ${regionNumber}: ${plural(subsetSize, { other: '# cells there can hold only the same # digits.' })}`
};

const hiddenNudges: Partial<Record<HintRegionKindEnum, RegionNudgeType>> = {
    [HintRegionKindEnum.ROW]: (regionNumber, subsetSize) =>
        msg`Look at row ${regionNumber}: ${plural(subsetSize, { other: '# digits there fit in only # cells.' })}`,
    [HintRegionKindEnum.COLUMN]: (regionNumber, subsetSize) =>
        msg`Look at column ${regionNumber}: ${plural(subsetSize, { other: '# digits there fit in only # cells.' })}`,
    [HintRegionKindEnum.BOX]: (regionNumber, subsetSize) =>
        msg`Look at box ${regionNumber}: ${plural(subsetSize, { other: '# digits there fit in only # cells.' })}`
};

const gameGetSubsetNudge = (steps: readonly StepScriptStepType[]): MessageDescriptor | null => {
    const subset = gameFindSubset(steps, 0);
    if (!isDefined(subset)) {
        return null;
    }

    const { isHidden, region, narration } = subset;

    return (isHidden ? hiddenNudges : nakedNudges)[region.kind]?.(region.number, narration.cells.length) ?? null;
};

interface Props {
    readonly hintLevel: HintLevelEnum;
    readonly hintRegion: HintRegionInterface | null;
    readonly stepScript: StepScriptInterface;
}

export const HintLevelNarration = ({ hintLevel, hintRegion, stepScript }: Props) => {
    const { i18n, t } = useLingui();
    const { theme } = use(ThemeContext);
    const narrationScrollRef = useRef<ScrollViewInstance>(null);

    const regionNumber = hintRegion?.number;
    const regionCell = hintRegion?.cell;

    const subsetNudge = gameGetSubsetNudge(stepScript.steps);

    const getNarrationText = () => {
        if (hintLevel === HintLevelEnum.PATTERN) {
            return i18n._(gameGetPatternNarration(stepScript, hintRegion, i18n));
        }

        if (isDefined(subsetNudge)) {
            return i18n._(subsetNudge);
        }

        if (hintRegion?.kind === HintRegionKindEnum.ROW) {
            return t`Look at row ${regionNumber}.`;
        }

        if (hintRegion?.kind === HintRegionKindEnum.COLUMN) {
            return t`Look at column ${regionNumber}.`;
        }

        if (hintRegion?.kind === HintRegionKindEnum.BOX) {
            return t`Look at box ${regionNumber}.`;
        }

        if (hintRegion?.kind === HintRegionKindEnum.CELL && isDefined(regionCell)) {
            const cellName = gameGetCellName(regionCell);

            return t`Look around cell ${cellName}.`;
        }

        return t`Look at the highlighted cells.`;
    };
    const narrationText = getNarrationText();

    const narrationStyles = [styles.narration, { color: theme.colors.surface.raisedText }];

    useEffect(() => {
        AccessibilityInfo.announceForAccessibility(narrationText);
    }, [narrationText]);

    const handleNarrationContentSizeChange = () => {
        narrationScrollRef.current?.flashScrollIndicators();
    };

    return (
        <ScrollView
            onContentSizeChange={handleNarrationContentSizeChange}
            persistentScrollbar
            ref={narrationScrollRef}
            style={styles.narrationScroll}
            testID={HintStepNarrationSelectorsEnum.NARRATION_SCROLL}
        >
            <BlackText accessibilityLiveRegion="polite" style={narrationStyles} testID={HintStepNarrationSelectorsEnum.Narration}>
                {narrationText}
            </BlackText>
        </ScrollView>
    );
};

import { useLingui } from '@lingui/react/macro';
import { HintLevelEnum } from '@suuudokuuu/field-core';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import LucideX from 'lucide-react-native/icons/x';
import { use, useEffect, useRef } from 'react';
import { View } from 'react-native';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { AppIconButton } from '../../../@generic/components/app-icon-button/app-icon-button.tsx';
import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { techniqueLabelsConstant } from '../../../@generic/constants/technique-labels.constant.ts';
import { i18nIsRightToLeftLocale } from '../../../@generic/utils/i18n-is-right-to-left-locale.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { HintPanelEnterDurationMillisecondsConstant } from '../../constant/hint-panel-enter-duration.constant.ts';
import { GameContext } from '../../context/game.context.tsx';
import { useGameSnapshot } from '../../hooks/use-game-snapshot.hook.ts';
import { HintPanelSelectors } from '../hint-panel/hint-panel.selectors.ts';
import { HintPanelStyles as styles } from '../hint-panel/hint-panel.styles.ts';
import { HintStepNarrationSelectors } from '../hint-step-narration/hint-step-narration.selectors.ts';

import type { HostInstance } from 'react-native';

export const HintPanelHeader = () => {
    const { i18n, t } = useLingui();
    const { theme } = use(ThemeContext);
    const { engine } = use(GameContext);
    const snapshot = useGameSnapshot();
    const headerRef = useRef<HostInstance>(null);

    const { hintLevel, stepIndex, stepScript } = snapshot;
    const technique =
        hintLevel === HintLevelEnum.WALKTHROUGH ? stepScript?.steps.at(stepIndex)?.narration.technique : stepScript?.technique;
    const remainingSteps = stepScript?.steps.slice(hintLevel === HintLevelEnum.WALKTHROUGH ? stepIndex : 0);
    const remainingTechniques = [...new Set(remainingSteps?.map(step => step.narration.technique))];

    useEffect(() => {
        const focusTimeout = setTimeout(() => headerRef.current?.focus(), HintPanelEnterDurationMillisecondsConstant);

        return () => {
            clearTimeout(focusTimeout);
        };
    }, []);

    if (!isDefined(technique)) {
        return null;
    }

    const getTechniqueName = (stepTechnique: SolutionTechniqueEnum): string =>
        stepTechnique === SolutionTechniqueEnum.Guess ? t`Reveal` : i18n._(techniqueLabelsConstant[stepTechnique]);
    const techniqueName = getTechniqueName(technique);
    const chainArrow = i18nIsRightToLeftLocale(i18n.locale) ? '←' : '→';
    const followingTechniques = remainingTechniques
        .filter(remainingTechnique => remainingTechnique !== technique)
        .map(followingTechnique => `${chainArrow} ${getTechniqueName(followingTechnique)}`)
        .join(' ');
    const handleDismiss = () => {
        engine.stopStepScript();
    };

    return (
        <View ref={headerRef} style={styles.header} tabIndex={-1}>
            <View style={styles.titles}>
                <BlackText
                    maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                    numberOfLines={2}
                    role="heading"
                    style={styles.technique}
                    testID={HintStepNarrationSelectors.Technique}
                >
                    {techniqueName}
                </BlackText>
                {isNotEmptyString(followingTechniques) ? (
                    <BlackText
                        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                        numberOfLines={2}
                        style={styles.techniqueChain}
                        testID={HintStepNarrationSelectors.TECHNIQUE_CHAIN}
                    >
                        {followingTechniques}
                    </BlackText>
                ) : null}
            </View>
            <AppIconButton
                accessibilityLabel={t`Close hint`}
                onPress={handleDismiss}
                size="compact"
                style={styles.dismissButton}
                testID={HintPanelSelectors.DismissButton}
                variant="ghost"
            >
                <LucideX color={theme.colors.text.primary} />
            </AppIconButton>
        </View>
    );
};

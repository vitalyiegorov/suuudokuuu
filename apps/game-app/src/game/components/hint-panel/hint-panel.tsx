import { HintLevelEnum, buildStepScriptState } from '@suuudokuuu/field-core';
import { use } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInUp, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isDefined } from '@rnw-community/shared';

import { animationEaseOutCurveConstant } from '../../../@generic/constant/animation-ease-out-curve.constant.ts';
import { useReduceMotion } from '../../../preference/hook/use-reduce-motion.hook.ts';
import { ThemeContext } from '../../../theme/context/theme.context.ts';
import { HintPanelEnterDurationMillisecondsConstant } from '../../constant/hint-panel-enter-duration.constant.ts';
import { useGameSnapshot } from '../../hooks/use-game-snapshot.hook.ts';
import { HintLevelNarration } from '../hint-level-narration/hint-level-narration.tsx';
import { HintPanelApplyButton } from '../hint-panel-apply-button/hint-panel-apply-button.tsx';
import { HintPanelHeader } from '../hint-panel-header/hint-panel-header.tsx';
import { HintStepNarration } from '../hint-step-narration/hint-step-narration.tsx';
import { HintStepper } from '../hint-stepper/hint-stepper.tsx';

import { HintPanelSelectors } from './hint-panel.selectors.ts';
import { HintPanelStyles as styles } from './hint-panel.styles.ts';

const panelEaseOut = Easing.bezier(...animationEaseOutCurveConstant);
const panelEnterOffset = 8;
const panelExitDurationMs = 150;
const panelResizeDurationMs = 200;
const pageFadeDurationMs = 150;

const panelEntering =
    Platform.OS === 'web'
        ? FadeIn.duration(HintPanelEnterDurationMillisecondsConstant).easing(panelEaseOut)
        : FadeInUp.withInitialValues({ opacity: 0, translateY: panelEnterOffset })
              .duration(HintPanelEnterDurationMillisecondsConstant)
              .easing(panelEaseOut);
const panelReducedEntering = FadeIn.duration(pageFadeDurationMs);
const panelExiting = FadeOut.duration(panelExitDurationMs);
const panelLayout = LinearTransition.duration(panelResizeDurationMs).easing(panelEaseOut);
const pageEntering = FadeIn.duration(pageFadeDurationMs);

interface Props {
    readonly controlsTop: number;
    readonly availableHeight: number;
}

export const HintPanel = ({ controlsTop, availableHeight }: Props) => {
    const { theme } = use(ThemeContext);
    const snapshot = useGameSnapshot();

    const insets = useSafeAreaInsets();

    const isMotionReduced = useReduceMotion();

    const { stepScript, stepIndex, hintLevel, hintPageIndex, hintPageCount, revealedImplicationCount } = snapshot;
    const currentStep = stepScript?.steps[stepIndex];

    if (!isDefined(stepScript) || !isDefined(currentStep)) {
        return null;
    }

    const { hintRegion } = buildStepScriptState(stepScript, stepIndex, hintLevel);
    const containerStyles = [styles.container, { backgroundColor: theme.colors.background, borderColor: theme.colors.surface.border }];
    const surfaceStyles = [StyleSheet.absoluteFill, { backgroundColor: theme.colors.surface.group }];
    const isLastPage = hintPageIndex >= hintPageCount - 1;
    const isSinglePage = hintPageCount <= 1;
    const placementValue = isLastPage ? stepScript.placement?.value : null;
    const panelEnteringAnimation = isMotionReduced ? panelReducedEntering : panelEntering;

    return (
        <Animated.View
            entering={panelEnteringAnimation}
            exiting={panelExiting}
            pointerEvents="box-none"
            style={styles.region(controlsTop, availableHeight, insets)}
        >
            <Animated.View style={containerStyles} testID={HintPanelSelectors.Root} {...(!isMotionReduced && { layout: panelLayout })}>
                <View style={surfaceStyles} />
                <HintPanelHeader />
                <Animated.View entering={pageEntering} key={hintPageIndex} style={styles.page}>
                    {hintLevel === HintLevelEnum.WALKTHROUGH ? (
                        <HintStepNarration revealedImplicationCount={revealedImplicationCount} step={currentStep} value={placementValue} />
                    ) : (
                        <HintLevelNarration hintLevel={hintLevel} hintRegion={hintRegion} stepScript={stepScript} />
                    )}
                </Animated.View>
                {isSinglePage ? (
                    <View style={styles.actions} testID={HintPanelSelectors.FOOTER}>
                        <HintPanelApplyButton style={styles.footerButton} />
                    </View>
                ) : (
                    <HintStepper />
                )}
            </Animated.View>
        </Animated.View>
    );
};

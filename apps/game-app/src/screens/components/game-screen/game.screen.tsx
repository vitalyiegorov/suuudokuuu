import { useLingui } from '@lingui/react/macro';
import { useAppLayout } from '@suuudokuuu/ui';
import { ImpactFeedbackStyle } from 'expo-haptics';
import { useRouter } from 'expo-router';
import { use, useRef, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';

import { emptyFn, isDefined, isNotEmptyString, isPositiveNumber } from '@rnw-community/shared';

import { HomeHrefConstant } from '../../../@generic/constant/home-href.constant.ts';
import { Alert } from '../../../@generic/util/alert.util.ts';
import { i18nIsRightToLeftLocale } from '../../../@generic/util/i18n-is-right-to-left-locale.util.ts';
import { ChallengeRaceHud } from '../../../challenge/components/challenge-race-hud/challenge-race-hud.tsx';
import { ChallengeRecordHud } from '../../../challenge/components/challenge-record-hud/challenge-record-hud.tsx';
import { ChallengeScreenshotRecorder } from '../../../challenge/components/challenge-screenshot-recorder/challenge-screenshot-recorder.tsx';
import { Field } from '../../../game/component/field.component.tsx';
import { GameTimerController } from '../../../game/component/game-timer-controller.component.tsx';
import { HintPanel } from '../../../game/component/hint-panel.component.tsx';
import { GameToolsSlotReservedHeightConstant } from '../../../game/constant/game-tools-slot-reserved-height.constant.ts';
import { GameContext } from '../../../game/context/game.context.tsx';
import { useBoardGeometry } from '../../../game/hook/use-board-geometry.hook.ts';
import { useCurrentRunValue } from '../../../game/hook/use-current-run-value.hook.ts';
import { useKeyboardControls } from '../../../game/hook/use-keyboard-controls.hook.tsx';
import { gameGetControlsSlackHeight } from '../../../game/util/game-get-controls-slack-height.util.ts';
import { gameToggleCellCandidate } from '../../../game/util/game-toggle-cell-candidate.util.ts';
import { runCurrentRunCommand } from '../../../game/util/run-current-run-command.util.ts';
import { useSettings } from '../../../preference/hook/use-settings.hook.ts';
import { useVibration } from '../../../preference/hook/use-vibration.hook.ts';
import { ThemeContext } from '../../../theme/context/theme.context.ts';

import { GameActions } from './game-actions/game-actions.tsx';
import { GameEngineEvents } from './game-engine-events/game-engine-events.tsx';
import { GameInputTools } from './game-input-tools/game-input-tools.tsx';
import { GameNumpadStyles as numpadStyles } from './game-numpad/game-numpad.styles.ts';
import { GameNumpad } from './game-numpad/game-numpad.tsx';
import { GameScreenSelectors } from './game-screen.selectors.ts';
import { GameScreenStyles as styles } from './game-screen.styles.ts';
import { GameShareButton } from './game-share-button/game-share-button.tsx';
import { GameStatusBlock } from './game-status-block/game-status-block.tsx';
import { GameTechniqueBadge } from './game-technique-badge/game-technique-badge.tsx';

import type { AvailableValuesItemRefInterface } from '../../../game/interface/available-values-item-ref.interface.ts';
import type { FieldRefInterface } from '../../../game/interface/field-ref.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';
import type { LayoutChangeEvent } from 'react-native';

// oxlint-disable-next-line max-lines-per-function -- Game orchestration component requires many handlers and refs
export const GameScreen = () => {
    const router = useRouter();
    const { i18n, t } = useLingui();

    const { engine } = use(GameContext);
    const { theme } = use(ThemeContext);

    const [, hapticImpact] = useVibration();

    const { sizeClass } = useAppLayout();
    const { fontScale, height, width } = useWindowDimensions();
    const isWideLayout = sizeClass === 'wide';
    const reservedBoardHeight = isWideLayout
        ? 0
        : GameToolsSlotReservedHeightConstant + gameGetControlsSlackHeight(fontScale, width, height);
    const { cellSize: boardCellSize, cellMargin: boardCellMargin, boardSize, onBoardAreaLayout } = useBoardGeometry(reservedBoardHeight);
    const hasRival = useCurrentRunValue(currentRun => isNotEmptyString(currentRun.challengeState));
    const hideAutoCandidates = useCurrentRunValue(currentRun => currentRun.maxMistakes === 0);
    const isChallengeRun = useCurrentRunValue(currentRun => currentRun.isChallengeRun);
    const { isLeftHanded, keepActiveCell } = useSettings();

    const availableValuesRefs = useRef<Record<number, AvailableValuesItemRefInterface | null>>({});
    const fieldRef = useRef<FieldRefInterface>(null);

    const [controlsTop, setControlsTop] = useState(0);
    const [gameRowHeight, setGameRowHeight] = useState(0);

    const handleOpenSettings = () => {
        void runCurrentRunCommand(currentRunService => currentRunService.pause(false)).catch(emptyFn);
        router.push('/game-settings');
    };

    const handleConfirmedExit = () => {
        engine.stopStepScript();
        void runCurrentRunCommand(currentRunService => currentRunService.reset).catch(() => router.dismissTo(HomeHrefConstant));
    };
    const handleExit = () => {
        Alert(t`Stop current run?`, t`All progress will be lost`, [
            { text: t`Cancel`, style: 'cancel' },
            { text: t`OK`, onPress: handleConfirmedExit }
        ]);
    };

    const handleSelectCell = (cell: CellInterface | undefined) => {
        engine.selectCell(cell);
        hapticImpact(ImpactFeedbackStyle.Light);
    };

    const handleDeselectCell = () => {
        engine.selectCell();
    };

    const handlePause = () => {
        const openPauseScreen = () => router.replace('/pause');

        void runCurrentRunCommand(currentRunService => currentRunService.pause()).then(openPauseScreen, openPauseScreen);
    };

    const handleSelectValue = (value: number) => {
        const { inputMode, selectedCell: targetCell, stepScript } = engine.getSnapshot();

        if (isDefined(stepScript) || !engine.Sudoku.isBlankCell(targetCell)) {
            return;
        }

        availableValuesRefs.current[value]?.triggerAnimation();

        if (inputMode === 'candidate') {
            gameToggleCellCandidate(engine, { ...targetCell, value });
            hapticImpact(ImpactFeedbackStyle.Light);
        } else {
            engine.inputValue(value);
        }
    };

    const handleGameRowLayout = (event: LayoutChangeEvent) => {
        setGameRowHeight(event.nativeEvent.layout.height);
    };

    const handleControlsLayout = (event: LayoutChangeEvent) => {
        setControlsTop(event.nativeEvent.layout.y);
    };

    const handleAvailableRef = (value: number) => (ref: AvailableValuesItemRefInterface | null) => {
        availableValuesRefs.current[value] = ref;
    };

    const keyboardControlsElement = useKeyboardControls(handleSelectCell, handleSelectValue, handleExit);

    const gameActionsIconColor = theme.colors.surface.raisedText;
    const hintPanelAvailableHeight = isWideLayout ? boardSize : gameRowHeight;
    const hintPanel = isPositiveNumber(controlsTop) ? (
        <HintPanel availableHeight={hintPanelAvailableHeight} controlsTop={controlsTop} />
    ) : null;

    const numpadElement = <GameNumpad availableValuesRefsHandler={handleAvailableRef} onSelectValue={handleSelectValue} />;

    const statusBlock = <GameStatusBlock />;
    const pauseAction = { ...(!isChallengeRun && { onPause: handlePause }) };
    const compactGameActions = (
        <GameActions actionIconColor={gameActionsIconColor} onExit={handleExit} onOpenSettings={handleOpenSettings} {...pauseAction} />
    );
    const wideGameActions = (
        <GameActions actionIconColor={gameActionsIconColor} onExit={handleExit} onOpenSettings={handleOpenSettings} {...pauseAction}>
            {isChallengeRun ? null : <GameShareButton iconColor={gameActionsIconColor} />}
        </GameActions>
    );
    const challengeHudContent = hasRival ? <ChallengeRaceHud /> : <ChallengeRecordHud />;
    const challengeRecorder = isChallengeRun ? <ChallengeScreenshotRecorder /> : null;
    const runHud = isChallengeRun ? challengeHudContent : <GameTechniqueBadge />;
    const isGameRowReversed = isLeftHanded !== i18nIsRightToLeftLocale(i18n.locale);

    return (
        <Pressable
            accessible={false}
            {...(!keepActiveCell && { onPress: handleDeselectCell })}
            style={styles.container}
            tabIndex={-1}
            testID={GameScreenSelectors.Root}
        >
            <GameTimerController />
            <GameEngineEvents fieldRef={fieldRef} />
            {keyboardControlsElement}

            {challengeRecorder}
            {isWideLayout ? null : (
                <View style={styles.topBar}>
                    {statusBlock}
                    {compactGameActions}
                </View>
            )}

            {isWideLayout ? null : runHud}

            <View onLayout={handleGameRowLayout} style={styles.gameRow(isGameRowReversed)}>
                <View onLayout={onBoardAreaLayout} style={styles.boardArea}>
                    {isWideLayout ? null : <View style={styles.boardSpacer} />}

                    <Field cellMargin={boardCellMargin} cellSize={boardCellSize} onSelect={handleSelectCell} ref={fieldRef} />

                    {isWideLayout ? null : (
                        <View onLayout={handleControlsLayout} style={styles.toolsSlot}>
                            <GameInputTools hideAutoCandidates={hideAutoCandidates} isLeftHanded={isLeftHanded} />
                        </View>
                    )}
                </View>

                <View style={styles.panelArea(boardSize)}>
                    {isWideLayout ? statusBlock : null}

                    {isWideLayout ? runHud : null}

                    <View {...(isWideLayout && { onLayout: handleControlsLayout })} style={styles.panelInputArea}>
                        {isWideLayout ? (
                            <ScrollView contentContainerStyle={numpadStyles.scrollContent} style={numpadStyles.scroll}>
                                {numpadElement}
                            </ScrollView>
                        ) : (
                            numpadElement
                        )}

                        {isWideLayout ? <GameInputTools hideAutoCandidates={hideAutoCandidates} isLeftHanded={isLeftHanded} /> : null}
                    </View>

                    {isWideLayout ? wideGameActions : null}

                    {isWideLayout ? hintPanel : null}
                </View>

                {isWideLayout ? null : hintPanel}
            </View>
        </Pressable>
    );
};

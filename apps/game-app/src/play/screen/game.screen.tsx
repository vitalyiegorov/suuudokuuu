import { useLingui } from '@lingui/react/macro';
import { useAppLayout } from '@suuudokuuu/ui';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';

import { isPositiveNumber } from '@rnw-community/shared';

import { i18nIsRightToLeftLocale } from '../../@generic/util/i18n-is-right-to-left-locale.util.ts';
import { ChallengeScreenshotRecorder } from '../../challenge/component/challenge-screenshot-recorder.component.ts';
import { Field } from '../../game/component/field.component.tsx';
import { GameTimerController } from '../../game/component/game-timer-controller.component.ts';
import { HintPanel } from '../../game/component/hint-panel.component.tsx';
import { GamePanelConstant } from '../../game/constant/game-panel.constant.ts';
import { useBoardGeometry } from '../../game/hook/use-board-geometry.hook.ts';
import { useCurrentRunValue } from '../../game/hook/use-current-run-value.hook.ts';
import { useKeyboardControls } from '../../game/hook/use-keyboard-controls.hook.tsx';
import { gameGetControlsSlackHeight } from '../../game/util/game-get-controls-slack-height.util.ts';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { GameActions } from '../component/game-actions.component.tsx';
import { GameEngineEvents } from '../component/game-engine-events.component.ts';
import { GameInputTools } from '../component/game-input-tools.component.tsx';
import { GameNumpad } from '../component/game-numpad.component.tsx';
import { GameRunHud } from '../component/game-run-hud.component.tsx';
import { GameStatusBlock } from '../component/game-status-block.component.tsx';
import { GameScreenSelectorsEnum } from '../enum/game-screen-selectors.enum.ts';
import { useGameExit } from '../hook/use-game-exit.hook.ts';
import { useGameInput } from '../hook/use-game-input.hook.ts';
import { GameNumpadStyles as numpadStyles } from '../style/game-numpad.style.ts';
import { GameScreenStyles as styles } from '../style/game-screen.style.ts';

import type { FieldRefInterface } from '../../game/interface/field-ref.interface.ts';
import type { LayoutChangeEvent } from 'react-native';

export const GameScreen = () => {
    const { i18n } = useLingui();
    const { fontScale, height, width } = useWindowDimensions();
    const isWideLayout = useAppLayout().sizeClass === 'wide';
    const controlsHeight = GamePanelConstant.toolsSlotReservedHeight + gameGetControlsSlackHeight(fontScale, width, height);
    const { cellSize, cellMargin, boardSize, onBoardAreaLayout } = useBoardGeometry(isWideLayout ? 0 : controlsHeight);
    const isChallengeRun = useCurrentRunValue(currentRun => currentRun.isChallengeRun);
    const { isLeftHanded, keepActiveCell } = useSettings();
    const fieldRef = useRef<FieldRefInterface>(null);
    const [controlsTop, setControlsTop] = useState(0);
    const [gameRowHeight, setGameRowHeight] = useState(0);
    const handleExit = useGameExit();
    const { handleAvailableRef, handleDeselectCell, handleSelectCell, handleSelectValue } = useGameInput();
    const keyboardControlsElement = useKeyboardControls(handleSelectCell, handleSelectValue, handleExit);

    const handleGameRowLayout = (event: LayoutChangeEvent) => {
        setGameRowHeight(event.nativeEvent.layout.height);
    };

    const handleControlsLayout = (event: LayoutChangeEvent) => {
        setControlsTop(event.nativeEvent.layout.y);
    };

    const hintPanelHeight = isWideLayout ? boardSize : gameRowHeight;
    const hintPanel = isPositiveNumber(controlsTop) ? <HintPanel availableHeight={hintPanelHeight} controlsTop={controlsTop} /> : null;
    const numpad = <GameNumpad availableValuesRefsHandler={handleAvailableRef} onSelectValue={handleSelectValue} />;
    const isGameRowReversed = isLeftHanded !== i18nIsRightToLeftLocale(i18n.locale);

    return (
        <Pressable
            accessible={false}
            {...(!keepActiveCell && { onPress: handleDeselectCell })}
            style={styles.container}
            tabIndex={-1}
            testID={GameScreenSelectorsEnum.Root}
        >
            <GameTimerController />
            <GameEngineEvents fieldRef={fieldRef} />
            {keyboardControlsElement}
            {isChallengeRun ? <ChallengeScreenshotRecorder /> : null}

            {isWideLayout ? null : (
                <>
                    <View style={styles.topBar}>
                        <GameStatusBlock />
                        <GameActions onExit={handleExit} />
                    </View>
                    <GameRunHud />
                </>
            )}

            <View onLayout={handleGameRowLayout} style={styles.gameRow(isGameRowReversed)}>
                <View onLayout={onBoardAreaLayout} style={styles.boardArea}>
                    {isWideLayout ? null : <View style={styles.boardSpacer} />}

                    <Field cellMargin={cellMargin} cellSize={cellSize} onSelect={handleSelectCell} ref={fieldRef} />

                    {isWideLayout ? null : (
                        <View onLayout={handleControlsLayout} style={styles.toolsSlot}>
                            <GameInputTools />
                        </View>
                    )}
                </View>

                {isWideLayout ? (
                    <View style={styles.panelArea(boardSize)}>
                        <GameStatusBlock />
                        <GameRunHud />
                        <View onLayout={handleControlsLayout} style={styles.panelInputArea}>
                            <ScrollView contentContainerStyle={numpadStyles.scrollContent} style={numpadStyles.scroll}>
                                {numpad}
                            </ScrollView>
                            <GameInputTools />
                        </View>
                        <GameActions onExit={handleExit} />
                        {hintPanel}
                    </View>
                ) : (
                    <View style={styles.panelArea(boardSize)}>
                        <View style={styles.panelInputArea}>{numpad}</View>
                    </View>
                )}
                {isWideLayout ? null : hintPanel}
            </View>
        </Pressable>
    );
};

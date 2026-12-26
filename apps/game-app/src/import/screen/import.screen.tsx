import { useLingui } from '@lingui/react/macro';
import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { MaxFontSizeMultiplierConstant, SpacingConstant } from '@suuudokuuu/theme';
import * as Effect from 'effect/Effect';
import * as Clipboard from 'expo-clipboard';
import { NotificationFeedbackType } from 'expo-haptics';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { useIsFocused } from 'expo-router';
import { use, useEffect, useEffectEvent, useRef, useState } from 'react';
import { Platform, ScrollView, View, useWindowDimensions } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { ShortScreenHeightConstant } from '../../@generic/constant/short-screen-height.constant.ts';
import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { SheetFrame } from '../../chrome/component/sheet-frame.component.tsx';
import { GameContext } from '../../game/context/game.context.tsx';
import { useConfirmRunReplacement } from '../../game/hook/use-confirm-run-replacement.hook.ts';
import { gameGetBoardGeometry } from '../../game/util/game-get-board-geometry.util.ts';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { useVibration } from '../../preference/hook/use-vibration.hook.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';
import { ImportBoard } from '../component/import-board.component.tsx';
import { ImportCellKind } from '../component/import-cell-kind.component.tsx';
import { ImportCellPad } from '../component/import-cell-pad.component.tsx';
import { ImportDock } from '../component/import-dock.component.tsx';
import { ImportHeader } from '../component/import-header.component.tsx';
import { ImportSources } from '../component/import-sources.component.tsx';
import { ImportStatus } from '../component/import-status.component.tsx';
import { ImportCompactPressHeightConstant } from '../constant/import-compact-press-height.constant.ts';
import { ImportHeaderHeightConstant } from '../constant/import-header-height.constant.ts';
import { ImportRegularPressHeightConstant } from '../constant/import-regular-press-height.constant.ts';
import { ImportScreenSelectorsEnum } from '../enum/import-screen-selectors.enum.ts';
import { useImportAssessment } from '../hook/use-import-assessment.hook.ts';
import { useImportReview } from '../hook/use-import-review.hook.ts';
import { ImportScreenStyles as styles } from '../style/import-screen.style.ts';
import { importScreenReadGrid } from '../util/import-screen-read-grid.util.ts';
import { importScreenScanImage } from '../util/import-screen-scan-image.util.ts';
import { importScreenSubscribeWebInput } from '../util/import-screen-subscribe-web-input.util.ts';
import { importScreenSubscribeWebPaste } from '../util/import-screen-subscribe-web-paste.util.ts';

import type * as Fiber from 'effect/Fiber';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ScrollViewInstance } from 'react-native';

const ImportWebDetent = 0.975;
const ImportDetent = Platform.OS === 'web' ? ImportWebDetent : 1;
const ImportSheetHandleHeight = Platform.OS === 'web' ? 13 : 0;
const ImportBoardSideMax = 480;
const ImportBoardCellSizeMin = 25;
const ImportBoardSideMin = defaultSudokuConfig.fieldSize * ImportBoardCellSizeMin;
const ImportStatusLinesHeight = 44;
const ImportStatusWrapHeight = 18;
const ImportColumnWidthMin = 240;

const ImportBoardGeometryOptions = {
    reservedHeight: 0,
    fieldSize: defaultSudokuConfig.fieldSize,
    fieldGroupSize: defaultSudokuConfig.fieldGroupWidth
};
interface Props {
    readonly initialText: string;
}

// oxlint-disable-next-line max-lines-per-function -- Layout/form component requires many lines
export const ImportScreen = ({ initialText }: Props) => {
    const { t } = useLingui();
    const isFocused = useIsFocused();
    const window = useWindowDimensions();
    const { rt } = useUnistyles();
    const { createFromImport } = use(GameContext);
    const { cellMargin } = useSettings();
    const confirmRunReplacement = useConfirmRunReplacement();
    const [hapticNotification] = useVibration();
    const { state, puzzleAtom, puzzleString, reset, loadText, loadGrid, input, toggleEntry, moveSelection, update, selectCell } =
        useImportReview(initialText);
    const { entryString, isPasteMissed, isGridMissed, isRecognizing, isTyping, selectedCellIndex } = state;
    const scrollRef = useRef<ScrollViewInstance>(null);
    const scrollOffset = useRef(0);
    const [measuredSheetHeight, setMeasuredSheetHeight] = useState<number>();
    const { hasDigits, boardAssessed, uniqueAssessment, isCheckFailed, conflictCellIndexes } = useImportAssessment(
        puzzleAtom,
        puzzleString
    );

    const hasBoard = hasDigits || isTyping || isRecognizing;
    const fontScale = Math.min(window.fontScale, MaxFontSizeMultiplierConstant);
    const isCompact = rt.screen.height < ShortScreenHeightConstant;
    const pressHeight = isCompact ? ImportCompactPressHeightConstant : ImportRegularPressHeightConstant;
    const gap = isCompact ? SpacingConstant.sm : SpacingConstant.md;
    const headerHeight = ImportHeaderHeightConstant - (isCompact ? SpacingConstant.md : 0);
    const contentInset = isCompact ? SpacingConstant.xs : SpacingConstant.md;
    const statusLinesHeight = ImportStatusLinesHeight + (isCompact ? 0 : ImportStatusWrapHeight);
    const statusHeight = gap + SpacingConstant.sm + statusLinesHeight * fontScale + ImportCompactPressHeightConstant;
    const frameSide = Math.min(window.width - SpacingConstant.md * 2, ImportBoardSideMax);
    const frameGeometry = { ...ImportBoardGeometryOptions, cellMargin, availableWidth: frameSide, availableHeight: frameSide };
    const frameWidth = gameGetBoardGeometry(frameGeometry).boardSize;
    const dockHeight = pressHeight * 3 + gap * 2 + rt.insets.bottom;
    const contentHeight = ImportSheetHandleHeight + headerHeight + frameWidth + statusHeight + contentInset * 2 + dockHeight;
    const maximumSheetHeight = Platform.OS === 'web' ? window.height : window.height - rt.insets.top;
    const calculatedSheetHeight = Math.min(contentHeight, maximumSheetHeight * ImportDetent);
    const sheetHeight = Math.min(calculatedSheetHeight, measuredSheetHeight ?? calculatedSheetHeight);
    const areaHeight = sheetHeight - ImportSheetHandleHeight - headerHeight - dockHeight - contentInset * 2;
    const boardSide = Math.floor(Math.max(ImportBoardSideMin, Math.min(frameSide, areaHeight - statusHeight)));
    const boardGeometry = gameGetBoardGeometry({ ...frameGeometry, availableWidth: boardSide, availableHeight: boardSide });
    const detents = [calculatedSheetHeight / maximumSheetHeight];
    const columnWidth = Math.min(frameWidth, Math.max(boardGeometry.boardSize, ImportColumnWidthMin));
    const handleScrollLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent) => {
        if (layout.height > 0) {
            setMeasuredSheetHeight(layout.y + layout.height + (hasBoard ? dockHeight : 0));
        }
    };
    const scrollLayoutProps = Platform.OS !== 'web' && { onLayout: handleScrollLayout };
    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        scrollOffset.current = event.nativeEvent.contentOffset.y;
    };
    const imageFiber = useRef<Fiber.Fiber<void> | null>(null);
    const interruptImage = () => {
        if (isDefined(imageFiber.current)) {
            imageFiber.current.interruptUnsafe();
        }
    };
    const handleReset = () => {
        interruptImage();
        reset();
    };
    const handleLoadText = (text: string) => {
        interruptImage();
        loadText(text);
    };
    const handlePaste = () =>
        void appRuntime.runFork(
            Effect.promise(() => Clipboard.getStringAsync()).pipe(Effect.map(handleLoadText), Effect.catchCause(logErrorCause))
        );
    const readImage = (uri: string) =>
        Effect.sync(() => update({ isRecognizing: true, isGridMissed: false, isPasteMissed: false, selectedCellIndex: null })).pipe(
            Effect.andThen(importScreenReadGrid(uri)),
            Effect.tap(scan =>
                Effect.sync(() => {
                    if (isDefined(scan)) {
                        loadGrid(scan);
                        hapticNotification(NotificationFeedbackType.Success);
                    } else {
                        update({ isRecognizing: false, isGridMissed: true });
                        hapticNotification(NotificationFeedbackType.Warning);
                    }
                })
            ),
            Effect.asVoid
        );
    const handleImageSource = (source: Effect.Effect<string | null>) => {
        interruptImage();
        imageFiber.current = appRuntime.runFork(
            source.pipe(
                Effect.flatMap(uri => (isDefined(uri) ? readImage(uri) : Effect.void)),
                Effect.catchCause(cause =>
                    Effect.sync(() => update({ isRecognizing: false, isGridMissed: true })).pipe(Effect.andThen(logErrorCause(cause)))
                )
            )
        );
    };
    const handlePhotos = () =>
        handleImageSource(
            Effect.promise(() => launchImageLibraryAsync({ mediaTypes: ['images'] })).pipe(
                Effect.map(result => (result.canceled ? null : (result.assets[0]?.uri ?? null)))
            )
        );
    const droppedCellIndexes = isDefined(uniqueAssessment)
        ? Array.from(entryString).flatMap((digit, index) =>
              digit !== '.' && digit !== uniqueAssessment.solutionString[index] ? [index] : []
          )
        : [];
    const wrongCellIndexes = [...conflictCellIndexes, ...droppedCellIndexes];
    const isPlayDisabled = !isDefined(uniqueAssessment) || isRecognizing;
    const contentStyles = [styles.content, !hasBoard && styles.sourcesContent, { width: columnWidth }];
    const statusSlotStyles = [styles.statusSlot, { height: statusHeight }];

    const handlePlay = () => {
        if (isDefined(uniqueAssessment)) {
            confirmRunReplacement(() => createFromImport(puzzleString, uniqueAssessment, entryString));
        }
    };

    const onMoveSelection = useEffectEvent(moveSelection);
    const onPastedText = useEffectEvent(handleLoadText);
    const onKeyboardInput = useEffectEvent(input);
    const onPastedImage = useEffectEvent((uri: string) => handleImageSource(Effect.succeed(uri)));
    const onSelectedCell = useEffectEvent((cellIndex: number) => {
        const rowHeight = boardGeometry.boardSize / defaultSudokuConfig.fieldSize;
        const rowTop = Math.floor(cellIndex / defaultSudokuConfig.fieldSize) * rowHeight;
        const offset = Math.max(0, Math.ceil(rowTop + rowHeight - areaHeight), Math.min(rowTop, scrollOffset.current));

        if (offset !== scrollOffset.current) {
            scrollRef.current?.scrollTo({ y: offset, animated: false });
        }
    });

    useEffect(
        () => () => {
            if (isDefined(imageFiber.current)) {
                imageFiber.current.interruptUnsafe();
            }
        },
        []
    );

    useEffect(() => (isFocused ? importScreenSubscribeWebPaste(onPastedText, onPastedImage) : emptyFn), [isFocused]);
    useEffect(() => (isFocused ? importScreenSubscribeWebInput(onMoveSelection, onKeyboardInput) : emptyFn), [isFocused]);

    useEffect(() => {
        if (isDefined(selectedCellIndex)) {
            onSelectedCell(selectedCellIndex);
        }
    }, [selectedCellIndex]);

    const handleScan = () => handleImageSource(importScreenScanImage);
    const handleType = () => update({ isTyping: true, isPasteMissed: false, isGridMissed: false, selectedCellIndex: 0 });
    const status = (
        <ImportStatus
            assessed={boardAssessed}
            isCheckFailed={isCheckFailed}
            puzzleString={puzzleString}
            review={state}
            uniqueAssessment={uniqueAssessment}
        />
    );

    return (
        <SheetFrame accessibilityLabel={t`Import a puzzle`} detents={detents}>
            <ImportHeader isResetVisible={hasBoard} onReset={handleReset} width={columnWidth} />
            <ScrollView
                ref={scrollRef}
                {...scrollLayoutProps}
                alwaysBounceVertical={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                contentContainerStyle={contentStyles}
                contentInsetAdjustmentBehavior="never"
                style={styles.scroll}
                testID={ImportScreenSelectorsEnum.Root}
            >
                {hasBoard ? (
                    <>
                        <ImportBoard
                            geometry={boardGeometry}
                            review={state}
                            conflictCellIndexes={wrongCellIndexes}
                            onSelectCell={selectCell}
                            puzzleString={puzzleString}
                        />
                        <View style={statusSlotStyles}>
                            {status}
                            <ImportCellKind onToggle={toggleEntry} puzzleString={puzzleString} review={state} />
                        </View>
                    </>
                ) : (
                    <ImportSources onScan={handleScan} onPhotos={handlePhotos} onPaste={handlePaste} onType={handleType}>
                        {isPasteMissed || isGridMissed ? status : null}
                    </ImportSources>
                )}
            </ScrollView>
            {hasBoard ? (
                <ImportDock height={dockHeight} isPlayDisabled={isPlayDisabled} onPlay={handlePlay} width={columnWidth}>
                    <ImportCellPad isDisabled={!isDefined(selectedCellIndex)} onInput={input} />
                </ImportDock>
            ) : null}
        </SheetFrame>
    );
};

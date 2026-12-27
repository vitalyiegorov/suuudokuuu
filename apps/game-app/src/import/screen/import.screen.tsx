import { useLingui } from '@lingui/react/macro';
import { use, useEffect, useEffectEvent } from 'react';
import { ScrollView, View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { SheetFrame } from '../../chrome/component/sheet-frame.component.tsx';
import { GameContext } from '../../game/context/game.context.ts';
import { useConfirmRunReplacement } from '../../game/hook/use-confirm-run-replacement.hook.ts';
import { ImportBoard } from '../component/import-board.component.tsx';
import { ImportCellKind } from '../component/import-cell-kind.component.tsx';
import { ImportCellPad } from '../component/import-cell-pad.component.tsx';
import { ImportDock } from '../component/import-dock.component.tsx';
import { ImportHeader } from '../component/import-header.component.tsx';
import { ImportSources } from '../component/import-sources.component.tsx';
import { ImportStatus } from '../component/import-status.component.tsx';
import { ImportScreenSelectorsEnum } from '../enum/import-screen-selectors.enum.ts';
import { useImportAssessment } from '../hook/use-import-assessment.hook.ts';
import { useImportLayout } from '../hook/use-import-layout.hook.ts';
import { useImportReview } from '../hook/use-import-review.hook.ts';
import { useImportSources } from '../hook/use-import-sources.hook.ts';
import { ImportScreenStyles as styles } from '../style/import-screen.style.ts';

interface Props {
    readonly initialText: string;
}

export const ImportScreen = ({ initialText }: Props) => {
    const { t } = useLingui();
    const { createFromImport } = use(GameContext);
    const confirmRunReplacement = useConfirmRunReplacement();
    const review = useImportReview(initialText);
    const { state, puzzleAtom, puzzleString, input, toggleEntry, selectCell } = review;
    const { entryString, isPasteMissed, isGridMissed, isRecognizing, isTyping, selectedCellIndex } = state;
    const assessment = useImportAssessment(puzzleAtom, puzzleString, entryString);
    const { boardAssessed, uniqueAssessment, isCheckFailed, wrongCellIndexes } = assessment;
    const hasBoard = assessment.hasDigits || isTyping || isRecognizing;
    const layout = useImportLayout(hasBoard);
    const { boardGeometry, columnWidth, dockHeight, scrollRef } = layout;
    const { handlePaste, handlePhotos, handleReset, handleScan, handleType } = useImportSources(review);
    const onSelectedCell = useEffectEvent(layout.scrollToCell);

    const isPlayDisabled = !isDefined(uniqueAssessment) || isRecognizing;
    const contentStyles = [styles.content(layout.isCompact), !hasBoard && styles.sourcesContent, { width: columnWidth }];
    const statusSlotStyles = [styles.statusSlot, { height: layout.statusHeight }];

    const handlePlay = () => {
        if (isDefined(uniqueAssessment)) {
            confirmRunReplacement(() => createFromImport(puzzleString, uniqueAssessment, entryString));
        }
    };

    useEffect(() => {
        if (isDefined(selectedCellIndex)) {
            onSelectedCell(selectedCellIndex);
        }
    }, [selectedCellIndex]);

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
        <SheetFrame accessibilityLabel={t`Import a puzzle`} detents={layout.detents}>
            <ImportHeader isResetVisible={hasBoard} onReset={handleReset} width={columnWidth} />
            <ScrollView
                ref={scrollRef}
                {...layout.scrollLayoutProps}
                alwaysBounceVertical={false}
                onScroll={layout.handleScroll}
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

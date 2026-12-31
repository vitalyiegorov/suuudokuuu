import { useLingui } from "@lingui/react/macro";
import { use } from "react";
import { ScrollView } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { SheetFrame } from "../../chrome/component/sheet-frame.component.tsx";
import { GameContext } from "../../game/context/game.context.ts";
import { useConfirmRunReplacement } from "../../game/hook/use-confirm-run-replacement.hook.ts";
import { ImportCellPad } from "../component/import-cell-pad.component.tsx";
import { ImportDock } from "../component/import-dock.component.tsx";
import { ImportHeader } from "../component/import-header.component.tsx";
import { ImportReviewBoard } from "../component/import-review-board.component.tsx";
import { ImportSources } from "../component/import-sources.component.tsx";
import { ImportStatus } from "../component/import-status.component.tsx";
import { ImportScreenSelectorsEnum } from "../enum/import-screen-selectors.enum.ts";
import { useImportAssessment } from "../hook/use-import-assessment.hook.ts";
import { useImportLayout } from "../hook/use-import-layout.hook.ts";
import { useImportReview } from "../hook/use-import-review.hook.ts";
import { useImportScroll } from "../hook/use-import-scroll.hook.ts";
import { useImportSources } from "../hook/use-import-sources.hook.ts";
import { ImportScreenStyles as styles } from "../style/import-screen.style.ts";

interface Props {
  readonly initialText: string;
}

export const ImportScreen = ({ initialText }: Props) => {
  const { t } = useLingui();
  const { createFromImport } = use(GameContext);
  const confirmRunReplacement = useConfirmRunReplacement();
  const review = useImportReview(initialText);
  const { state, puzzleAtom, puzzleString, input } = review;
  const { entryString, isPasteMissed, isGridMissed, isRecognizing, isTyping, selectedCellIndex } =
    state;
  const assessment = useImportAssessment(puzzleAtom, puzzleString, entryString);
  const { uniqueAssessment, wrongCellIndexes } = assessment;
  const hasBoard = assessment.hasDigits || isTyping || isRecognizing;
  const layout = useImportLayout(hasBoard);
  const { boardGeometry, controlsWidth, isWide } = layout;
  const { handlePaste, handlePhotos, handleReset, handleScan, handleType } =
    useImportSources(review);
  const { handleScroll, scrollRef } = useImportScroll(layout, selectedCellIndex);

  const isPadDisabled = !isDefined(selectedCellIndex);
  const isPlayDisabled = !isDefined(uniqueAssessment) || isRecognizing;
  const contentStyles = [
    styles.content(layout.isCompact),
    !hasBoard && styles.sourcesContent(layout.isCompact),
  ];

  const handlePlay = () => {
    if (isDefined(uniqueAssessment)) {
      confirmRunReplacement(() => createFromImport(puzzleString, uniqueAssessment, entryString));
    }
  };

  const status = (
    <ImportStatus
      assessment={assessment}
      guidanceLineCount={layout.guidanceLineCount}
      lineCount={layout.statusLineCount}
      puzzleString={puzzleString}
      review={state}
    />
  );

  const dock = (
    <ImportDock
      height={layout.dockHeight}
      insetBottom={layout.dockInset}
      isPlayDisabled={isPlayDisabled}
      onPlay={handlePlay}
      width={controlsWidth}
    >
      <ImportCellPad
        isDisabled={isPadDisabled}
        onInput={input}
        rowHeight={layout.padRowHeight}
        rowCount={layout.padRowCount}
        width={controlsWidth}
      />
    </ImportDock>
  );

  return (
    <SheetFrame accessibilityLabel={t`Import a puzzle`} detents={layout.detents}>
      <ImportHeader isResetVisible={hasBoard} onReset={handleReset} />
      <ScrollView
        ref={scrollRef}
        {...layout.scrollLayoutProps}
        alwaysBounceVertical={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={contentStyles}
        contentInsetAdjustmentBehavior="never"
        style={styles.scroll}
        testID={ImportScreenSelectorsEnum.Root}
      >
        {hasBoard ? (
          <ImportReviewBoard
            controlsWidth={controlsWidth}
            dock={isWide ? dock : null}
            conflictCellIndexes={wrongCellIndexes}
            geometry={boardGeometry}
            review={review}
            statusHeight={layout.statusHeight}
            statusWidth={layout.statusWidth}
          >
            {status}
          </ImportReviewBoard>
        ) : (
          <ImportSources
            onScan={handleScan}
            onPhotos={handlePhotos}
            onPaste={handlePaste}
            onType={handleType}
          >
            {isPasteMissed || isGridMissed ? status : null}
          </ImportSources>
        )}
      </ScrollView>
      {hasBoard && !isWide ? dock : null}
    </SheetFrame>
  );
};

import { useLingui } from "@lingui/react/macro";
import { ScrollView } from "react-native";

import { SheetFrame } from "../../chrome/component/sheet-frame.component.tsx";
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
  const review = useImportReview(initialText);
  const { state, puzzleAtom, puzzleString } = review;
  const { entryString, isPasteMissed, isGridMissed, isRecognizing, isTyping, selectedCellIndex } =
    state;
  const assessment = useImportAssessment(puzzleAtom, puzzleString, entryString);
  const { uniqueAssessment, wrongCellIndexes } = assessment;
  const hasBoard = assessment.hasDigits || isTyping || isRecognizing;
  const layout = useImportLayout(hasBoard);
  const { handlePaste, handlePhotos, handleReset, handleScan, handleType } =
    useImportSources(review);
  const { handleScroll, scrollRef } = useImportScroll(layout, selectedCellIndex);

  const contentStyles = [
    styles.content(layout.isCompact),
    !hasBoard && styles.sourcesContent(layout.isCompact),
  ];

  const status = (
    <ImportStatus
      assessment={assessment}
      layout={layout}
      puzzleString={puzzleString}
      review={state}
    />
  );

  const dock = <ImportDock layout={layout} review={review} uniqueAssessment={uniqueAssessment} />;
  const wideDock = layout.isWide ? dock : null;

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
            dock={wideDock}
            conflictCellIndexes={wrongCellIndexes}
            layout={layout}
            review={review}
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
      {hasBoard && !layout.isWide ? dock : null}
    </SheetFrame>
  );
};

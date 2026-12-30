import { msg, plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { ImportedPuzzleAssessmentKindEnum } from "@suuudokuuu/puzzle-forge";
import { AppText } from "@suuudokuuu/ui";
import LucideCircleExclamationPoint from "lucide-react-native/icons/circle-exclamation-point";
import { use } from "react";
import { ActivityIndicator, View, useWindowDimensions } from "react-native";
import { interpolateColor } from "react-native-reanimated";

import { isDefined } from "@rnw-community/shared";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { ImportScreenSelectorsEnum } from "../enum/import-screen-selectors.enum.ts";
import { useImportBoardText } from "../hook/use-import-board-text.hook.ts";
import { ImportStatusStyles as styles } from "../style/import-status.style.ts";

import { ImportReviewGuidance } from "./import-review-guidance.component.tsx";

import type { useImportAssessment } from "../hook/use-import-assessment.hook.ts";
import type { ImportReviewStateInterface } from "../interface/import-review-state.interface.ts";
import type { MessageDescriptor } from "@lingui/core";

const digitPattern = /[1-9]/u;

const getSourceMessage = ({
  isGridMissed,
  isPasteMissed,
  isRecognizing,
}: Props["review"]): MessageDescriptor | null => {
  if (isRecognizing) {
    return msg`Reading the puzzle…`;
  }
  if (isGridMissed) {
    return msg`Couldn't find a sudoku grid`;
  }

  return isPasteMissed ? msg`No puzzle found on the clipboard` : null;
};

const getSourceDetailMessage = ({
  isGridMissed,
  isPasteMissed,
  isRecognizing,
}: Props["review"]): MessageDescriptor | null => {
  if (isGridMissed && !isRecognizing) {
    return msg`Try a closer, straighter photo`;
  }

  return isPasteMissed ? msg`Copy a puzzle link or 81 digits, then paste again` : null;
};

const isEditHintVisible = (
  review: Props["review"],
  hasDigits: boolean,
  assessmentKind?: ImportedPuzzleAssessmentKindEnum | null,
) =>
  (assessmentKind === ImportedPuzzleAssessmentKindEnum.UNIQUE || !hasDigits) &&
  !isDefined(getSourceMessage(review)) &&
  !isDefined(review.selectedCellIndex) &&
  !digitPattern.test(review.entryString);

const errorForegroundBlend = 0.25;
const minimumStatusScale = 0.5;

interface Props {
  readonly assessment: Pick<
    ReturnType<typeof useImportAssessment>,
    "boardAssessed" | "hasDigits" | "isCheckFailed" | "uniqueAssessment"
  >;
  readonly review: Pick<
    ImportReviewStateInterface,
    | "entryString"
    | "isGridMissed"
    | "isPasteMissed"
    | "isRecognizing"
    | "selectedCellIndex"
    | "uncertainCellIndexes"
  >;
  readonly puzzleString: string;
}

export const ImportStatus = ({ assessment, puzzleString, review }: Props) => {
  const { boardAssessed: assessed, hasDigits, isCheckFailed, uniqueAssessment } = assessment;
  const { entryString, isRecognizing } = review;
  const uncertainCellCount = review.uncertainCellIndexes.length;
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const { height } = useWindowDimensions();

  const sourceMessage = getSourceMessage(review);
  const sourceDetailMessage = getSourceDetailMessage(review);
  const sourceText = isDefined(sourceMessage) ? t(sourceMessage) : null;
  const boardText = useImportBoardText(assessment);
  const assessmentKind = isCheckFailed ? null : assessed?.assessment.kind;
  const uncertainText =
    uncertainCellCount > 0
      ? t({
          message: plural(uncertainCellCount, {
            one: "Check the dotted digit",
            other: "Check the # dotted digits",
          }),
        })
      : null;
  const isReviewLeading =
    !isDefined(sourceText) && assessmentKind === ImportedPuzzleAssessmentKindEnum.UNIQUE;
  const reviewText = isReviewLeading ? uncertainText : null;
  const statusText = sourceText ?? reviewText ?? boardText;
  const sourceDetail = isDefined(sourceDetailMessage) ? t(sourceDetailMessage) : null;
  const sourceAssessment = isDefined(sourceText) ? null : uniqueAssessment;
  const editDetail = isEditHintVisible(review, hasDigits, assessmentKind)
    ? t`Tap a cell to edit`
    : null;
  const detailLead = sourceDetail ?? (isDefined(reviewText) ? null : uncertainText) ?? editDetail;
  const isError =
    (isDefined(sourceText) && !isRecognizing) ||
    isCheckFailed ||
    assessmentKind === ImportedPuzzleAssessmentKindEnum.CONFLICT ||
    assessmentKind === ImportedPuzzleAssessmentKindEnum.NO_SOLUTION;
  const errorColor = interpolateColor(
    errorForegroundBlend,
    [0, 1],
    [theme.colors.danger, theme.colors.text.primary],
  );
  const color = isError ? errorColor : theme.colors.text.primary;
  const textStyles = [styles.status, { color }];
  const lineCount = height < ShortScreenHeightConstant ? 1 : 2;

  return (
    <>
      <View
        accessibilityLabel={statusText}
        accessibilityLiveRegion="polite"
        accessible
        style={styles.container}
        testID={ImportScreenSelectorsEnum.Status}
      >
        {isError ? (
          <View style={styles.icon}>
            <LucideCircleExclamationPoint color={color} size={20} />
          </View>
        ) : null}
        {isRecognizing ? <ActivityIndicator color={color} size={20} style={styles.icon} /> : null}
        <AppText
          adjustsFontSizeToFit
          minimumFontScale={minimumStatusScale}
          numberOfLines={lineCount}
          style={textStyles}
          variant="label"
        >
          {statusText}
        </AppText>
      </View>
      <ImportReviewGuidance
        assessment={sourceAssessment}
        clueString={puzzleString}
        entryString={entryString}
        lead={detailLead}
      />
    </>
  );
};

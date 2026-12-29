import { getReadableColor } from "@suuudokuuu/theme";
import { Fragment, use } from "react";
import { Text, View } from "react-native";

import { cs, isDefined } from "@rnw-community/shared";

import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { useCandidateFontSize } from "../hook/use-candidate-font-size.hook.ts";

import type { FieldCellStateInterface } from "@suuudokuuu/field-core";
import type { TextStyle, ViewStyle } from "react-native";

const candidatesPerRow = 3;

interface Props {
  readonly cellSize: number;
  readonly markTint: string | null;
  readonly state: FieldCellStateInterface;
}

export const FieldCellCandidates = ({ cellSize, markTint, state }: Props) => {
  const { activeCandidate, patternCandidates } = state;
  const { candidates, eliminatedCandidates, isActive } = state.content;

  const { theme } = use(ThemeContext);

  const fontSize = useCandidateFontSize(cellSize);
  const { showActiveCandidates } = useSettings();

  const candidateSize = cellSize / candidatesPerRow;
  const noteColor = isDefined(markTint)
    ? getReadableColor(theme.colors.candidate.text, theme.colors.ink, markTint)
    : theme.colors.candidate.text;
  const textStyle: TextStyle = {
    color: isActive ? theme.colors.board.selectedText : noteColor,
    fontFamily: "Inter_500Medium",
    fontSize,
    height: Math.ceil(candidateSize),
    includeFontPadding: false,
    lineHeight: Math.ceil(candidateSize),
    position: "absolute",
    textAlign: "center",
    textAlignVertical: "center",
    width: candidateSize,
  };
  const patternCandidateStyle = {
    color: isActive ? theme.colors.board.selectedText : theme.colors.text.primary,
    fontFamily: "Inter_700Bold",
  };

  const getPlaceStyle = (candidate: number) => ({
    left: ((candidate - 1) % candidatesPerRow) * candidateSize,
    top: Math.floor((candidate - 1) / candidatesPerRow) * candidateSize,
  });
  const chipRingStyle: ViewStyle = {
    borderColor: theme.colors.ink,
    borderWidth: 1,
    height: Math.ceil(candidateSize),
    position: "absolute",
    width: candidateSize,
  };
  const hasChipRing = showActiveCandidates && isDefined(markTint) && theme.hasErrorOutline;

  return candidates.map((candidate) => {
    const placeStyle = getPlaceStyle(candidate);
    const chipRingStyles = [chipRingStyle, placeStyle];
    const candidateStyles = [
      textStyle,
      placeStyle,
      cs(candidate === activeCandidate && showActiveCandidates, {
        backgroundColor: theme.colors.candidate.fillSelected,
        color: theme.colors.candidate.textSelected,
      }),
      cs(patternCandidates.includes(candidate), patternCandidateStyle),
      cs(eliminatedCandidates.includes(candidate), {
        color: isActive ? theme.colors.board.selectedText : theme.colors.danger,
        textDecorationLine: "line-through",
      }),
    ];

    return (
      <Fragment key={`candidate-${candidate}`}>
        <Text allowFontScaling={false} style={candidateStyles}>
          {candidate}
        </Text>
        {candidate === activeCandidate && hasChipRing ? <View style={chipRingStyles} /> : null}
      </Fragment>
    );
  });
};

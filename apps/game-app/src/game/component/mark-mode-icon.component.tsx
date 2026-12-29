import { View, type ViewStyle } from "react-native";

import { CellMarksConstant } from "../constant/cell-marks.constant.ts";

import { CellMarkShape } from "./cell-mark-shape.component.tsx";

const shapeSize = 12;
const shapeGap = 2;
const iconStyle: ViewStyle = {
  flexDirection: "row",
  flexWrap: "wrap",
  gap: shapeGap,
  width: shapeSize * 2 + shapeGap,
};

interface Props {
  readonly color: string;
  readonly isActive: boolean;
}

export const MarkModeIcon = ({ color, isActive }: Props) => (
  <View style={iconStyle}>
    {CellMarksConstant.map((mark) => (
      <CellMarkShape
        key={mark}
        {...(!isActive && { fillColor: "none" })}
        mark={mark}
        outlineColor={color}
        size={shapeSize}
      />
    ))}
  </View>
);

import { CellMarkEnum } from "@suuudokuuu/generator";
import { MarkColorsConstant } from "@suuudokuuu/theme";
import Svg, { Path } from "react-native-svg";

import { CellMarkColorNamesConstant } from "../constant/cell-mark-color-names.constant.ts";

const markPaths: Record<CellMarkEnum, string> = {
  [CellMarkEnum.BLUE]: "m50,11a39,39,0,1,0,0,78a39,39,0,1,0,0,-78z",
  [CellMarkEnum.YELLOW]: "m50,8L94,88H6z",
  [CellMarkEnum.PURPLE]: "m50,6L94,50L50,94L6,50z",
  [CellMarkEnum.ORANGE]: "m16,16H84V84H16z",
};
const viewBoxSize = 100;
const maxStrokeWidth = 12;
const lineWidth = 1.5;

interface Props {
  readonly fillColor?: string;
  readonly mark: CellMarkEnum;
  readonly outlineColor: string;
  readonly size: number;
}

export const CellMarkShape = ({ fillColor, mark, outlineColor, size }: Props) => {
  const isLineOnly = fillColor === "none";
  const strokeWidth = Math.min((viewBoxSize * (isLineOnly ? lineWidth : 1)) / size, maxStrokeWidth);
  const fill = fillColor ?? MarkColorsConstant[CellMarkColorNamesConstant[mark]];

  return (
    <Svg aria-hidden height={size} viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`} width={size}>
      <Path
        d={markPaths[mark]}
        fill={fill}
        stroke={outlineColor}
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
    </Svg>
  );
};

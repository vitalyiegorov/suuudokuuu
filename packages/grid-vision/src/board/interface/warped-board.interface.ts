import type { BinaryImageInterface } from "../../image/interface/binary-image.interface.ts";
import type { GrayImageInterface } from "../../image/interface/gray-image.interface.ts";
import type { PointInterface } from "./point.interface.ts";

export interface WarpedBoardInterface {
  readonly corners: readonly PointInterface[];
  readonly homography: Float64Array;
  readonly rowOffsets: Float32Array | null;
  readonly gray: GrayImageInterface;
  readonly mask: BinaryImageInterface;
  readonly isDarkInk: boolean;
}

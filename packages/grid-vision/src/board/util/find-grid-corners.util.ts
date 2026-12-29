import { adaptiveThreshold } from "../../image/util/adaptive-threshold.util.ts";
import { dilateMask } from "../../image/util/dilate-mask.util.ts";
import { keepThinInk } from "../../image/util/keep-thin-ink.util.ts";
import { labelComponents } from "../../image/util/label-components.util.ts";

import type { BinaryImageInterface } from "../../image/interface/binary-image.interface.ts";
import type { ConnectedComponentInterface } from "../../image/interface/connected-component.interface.ts";
import type { GrayImageInterface } from "../../image/interface/gray-image.interface.ts";
import type { PointInterface } from "../interface/point.interface.ts";

const GRID_THRESHOLD_RADIUS_RATIO = 0.025;
const GRID_THRESHOLD_SENSITIVITY = 0.1;
const BRIDGE_RADIUS_RATIO = 0.008;
const MINIMUM_GRID_SIDE_RATIO = 0.25;
const MAXIMUM_CANDIDATE_COUNT = 3;

const findCorners = (
  mask: BinaryImageInterface,
  labels: Int32Array,
  component: ConnectedComponentInterface,
): PointInterface[] => {
  const { label, minX, maxX, minY, maxY } = component;
  let topLeft = { x: 0, y: 0, score: Infinity };
  let topRight = { x: 0, y: 0, score: -Infinity };
  let bottomRight = { x: 0, y: 0, score: -Infinity };
  let bottomLeft = { x: 0, y: 0, score: Infinity };
  const { data } = mask;
  const findEdge = (from: number, to: number, step: number): number => {
    for (let index = from; index !== to; index += step) {
      if (data[index] === 1 && labels[index] === label) {
        return index;
      }
    }

    return -1;
  };

  for (let y = minY; y <= maxY; y += 1) {
    const offset = y * mask.width;
    const first = findEdge(offset + minX, offset + maxX + 1, 1);

    if (first !== -1) {
      const left = first - offset;
      const right = findEdge(offset + maxX, first - 1, -1) - offset;

      topLeft = left + y < topLeft.score ? { x: left, y, score: left + y } : topLeft;
      topRight = right - y > topRight.score ? { x: right + 1, y, score: right - y } : topRight;
      bottomRight =
        right + y > bottomRight.score ? { x: right + 1, y: y + 1, score: right + y } : bottomRight;
      bottomLeft =
        left - y < bottomLeft.score ? { x: left, y: y + 1, score: left - y } : bottomLeft;
    }
  }

  return [topLeft, topRight, bottomRight, bottomLeft];
};

export const findGridCorners = (
  gray: GrayImageInterface,
  isFusedSearch: boolean,
  sensitivity = GRID_THRESHOLD_SENSITIVITY,
): PointInterface[][] => {
  const longestSide = Math.max(gray.width, gray.height);
  const minimumSide = MINIMUM_GRID_SIDE_RATIO * Math.min(gray.width, gray.height);
  const mask = adaptiveThreshold(
    gray,
    Math.round(longestSide * GRID_THRESHOLD_RADIUS_RATIO),
    sensitivity,
  );
  const bridgeRadius = Math.max(1, Math.round(longestSide * BRIDGE_RADIUS_RATIO));
  const inkMask = isFusedSearch ? keepThinInk(mask, bridgeRadius) : mask;

  const candidates = [inkMask, dilateMask(inkMask, bridgeRadius)]
    .map(labelComponents)
    .flatMap(({ labels, components }) =>
      components
        .filter(
          (component) =>
            component.maxX - component.minX >= minimumSide &&
            component.maxY - component.minY >= minimumSide,
        )
        .map((component) => ({
          labels,
          component,
          area: (component.maxX - component.minX) * (component.maxY - component.minY),
        })),
    );

  candidates.sort((first, second) => second.area - first.area);

  return candidates
    .slice(0, MAXIMUM_CANDIDATE_COUNT)
    .map(({ labels, component }) => findCorners(inkMask, labels, component));
};

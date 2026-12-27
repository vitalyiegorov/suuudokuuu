import { GRID_VISION } from "../../@generic/constant/grid-vision.constant.ts";
import { LATTICE } from "../constant/lattice.constant.ts";

import type { CombInterface } from "../interface/comb.interface.ts";
import type { LineProfileInterface } from "../interface/line-profile.interface.ts";

const LINE_COUNT = GRID_VISION.GRID_SIZE + 1;
const { LINE_REACH, PITCH_TOLERANCE } = LATTICE;
const REFINE_WINDOW_RATIO = 0.2;
const REFINE_MINIMUM_WEIGHT = 0.3;
const REFINE_PASSES = 2;

const sightLines = (profile: Float32Array, comb: CombInterface) => {
  const window = Math.max(LINE_REACH + 1, Math.round(comb.pitch * REFINE_WINDOW_RATIO));

  return Array.from({ length: LINE_COUNT }, (_, line) => {
    const center = Math.round(comb.start + line * comb.pitch);
    let weight = 0;
    let moment = 0;

    for (let position = center - window; position <= center + window; position += 1) {
      weight += profile[position] ?? 0;
      moment += (profile[position] ?? 0) * position;
    }

    return { line, weight, centroid: moment / Math.max(weight, Number.EPSILON) };
  }).filter((sighting) => sighting.weight >= REFINE_MINIMUM_WEIGHT);
};

export const refineComb = (
  { lines: profile }: LineProfileInterface,
  comb: CombInterface,
): CombInterface => {
  let refined = comb;

  for (let pass = 0; pass < REFINE_PASSES; pass += 1) {
    const sightings = sightLines(profile, refined);
    const weightSum = sightings.reduce((total, sighting) => total + sighting.weight, 0);
    const lineSum = sightings.reduce(
      (total, sighting) => total + sighting.weight * sighting.line,
      0,
    );
    const positionSum = sightings.reduce(
      (total, sighting) => total + sighting.weight * sighting.centroid,
      0,
    );
    const lineSquareSum = sightings.reduce(
      (total, sighting) => total + sighting.weight * sighting.line * sighting.line,
      0,
    );
    const linePositionSum = sightings.reduce(
      (total, sighting) => total + sighting.weight * sighting.line * sighting.centroid,
      0,
    );
    const spread = weightSum * lineSquareSum - lineSum * lineSum;
    const pitch =
      spread > 0 ? (weightSum * linePositionSum - lineSum * positionSum) / spread : refined.pitch;
    const isPlausible =
      weightSum > 0 && Math.abs(pitch - comb.pitch) <= comb.pitch * PITCH_TOLERANCE;

    refined = isPlausible
      ? { ...refined, pitch, start: (positionSum - pitch * lineSum) / weightSum }
      : refined;
  }

  return refined;
};

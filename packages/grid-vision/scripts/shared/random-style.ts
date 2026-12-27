import type { SeededRandom } from "./seeded-random.ts";

const HALF_TURN_DEGREES = 180;
const STYLE = {
  inkLevel: { minimum: 0, maximum: 70 },
  inkTint: { minimum: 0, maximum: 25 },
  paperLevel: { minimum: 215, maximum: 255 },
  paperGreenShade: { minimum: 0, maximum: 12 },
  paperBlueShade: { minimum: 0, maximum: 25 },
} as const;

export const symmetricRadians = (degrees: number): { minimum: number; maximum: number } => {
  const limit = (degrees * Math.PI) / HALF_TURN_DEGREES;

  return { minimum: -limit, maximum: limit };
};

export const toColor = (red: number, green: number, blue: number): string =>
  `rgb(${Math.round(red)}, ${Math.round(green)}, ${Math.round(blue)})`;

export const randomInk = (random: SeededRandom): string => {
  const level = random.between(STYLE.inkLevel);

  return toColor(
    level + random.between(STYLE.inkTint),
    level,
    level + random.between(STYLE.inkTint),
  );
};

export const randomPaper = (random: SeededRandom): string => {
  const level = random.between(STYLE.paperLevel);

  return toColor(
    level,
    level - random.between(STYLE.paperGreenShade),
    level - random.between(STYLE.paperBlueShade),
  );
};

export const getPairs = <T>(items: readonly T[]): (readonly [T, T])[] =>
  items.flatMap((first, position) =>
    items.slice(position + 1).map((second) => [first, second] as const),
  );

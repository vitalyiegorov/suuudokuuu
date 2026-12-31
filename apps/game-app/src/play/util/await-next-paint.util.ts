import * as Effect from "effect/Effect";

export const awaitNextPaint = Effect.callback<number>((resume) => {
  const frame = requestAnimationFrame((time) => resume(Effect.as(Effect.sleep(1), time)));

  return Effect.sync(() => cancelAnimationFrame(frame));
});

import * as Effect from "effect/Effect";

export const awaitNextPaint: Effect.Effect<void> = Effect.callback((resume) => {
  const frame = requestAnimationFrame(() => resume(Effect.sleep(1)));

  return Effect.sync(() => cancelAnimationFrame(frame));
});

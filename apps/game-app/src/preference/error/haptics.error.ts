import * as Schema from "effect/Schema";

export class HapticsError extends Schema.TaggedError<
  HapticsError,
  { readonly brand: unique symbol }
>()("HAPTICS", {
  cause: Schema.Defect(),
}) {}

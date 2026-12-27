import * as Schema from "effect/Schema";

export class AccessibilityInfoError extends Schema.TaggedError<
  AccessibilityInfoError,
  { readonly brand: unique symbol }
>()("ACCESSIBILITY_INFO", {
  cause: Schema.Defect(),
}) {}

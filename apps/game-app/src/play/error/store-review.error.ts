import * as Schema from "effect/Schema";

export class StoreReviewError extends Schema.TaggedError<
  StoreReviewError,
  { readonly brand: unique symbol }
>()("STORE_REVIEW", {
  cause: Schema.Defect(),
}) {}

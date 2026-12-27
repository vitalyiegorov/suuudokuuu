import * as Schema from "effect/Schema";

export class ShareError extends Schema.TaggedError<ShareError, { readonly brand: unique symbol }>()(
  "SHARE",
  {
    cause: Schema.Defect(),
  },
) {}

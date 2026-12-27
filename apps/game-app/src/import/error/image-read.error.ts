import * as Schema from "effect/Schema";

export class ImageReadError extends Schema.TaggedError<
  ImageReadError,
  { readonly brand: unique symbol }
>()("IMAGE_READ", {
  cause: Schema.Defect(),
}) {}

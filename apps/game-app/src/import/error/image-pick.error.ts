import * as Schema from "effect/Schema";

export class ImagePickError extends Schema.TaggedError<
  ImagePickError,
  { readonly brand: unique symbol }
>()("IMAGE_PICK", {
  cause: Schema.Defect(),
}) {}

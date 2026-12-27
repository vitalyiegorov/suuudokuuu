import * as Schema from "effect/Schema";

export class FileAccessError extends Schema.TaggedError<
  FileAccessError,
  { readonly brand: unique symbol }
>()("FILE_ACCESS", {
  cause: Schema.Defect(),
}) {}

import * as Schema from "effect/Schema";

export class StorageDirectoryError extends Schema.TaggedError<
  StorageDirectoryError,
  { readonly brand: unique symbol }
>()("STORAGE_DIRECTORY", {
  cause: Schema.Defect(),
}) {}

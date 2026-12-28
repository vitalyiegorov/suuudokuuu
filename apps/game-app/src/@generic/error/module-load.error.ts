import * as Schema from "effect/Schema";

export class ModuleLoadError extends Schema.TaggedError<
  ModuleLoadError,
  { readonly brand: unique symbol }
>()("MODULE_LOAD", {
  cause: Schema.Defect(),
}) {}

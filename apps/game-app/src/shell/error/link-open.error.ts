import * as Schema from "effect/Schema";

export class LinkOpenError extends Schema.TaggedError<
  LinkOpenError,
  { readonly brand: unique symbol }
>()("LINK_OPEN", {
  cause: Schema.Defect(),
}) {}

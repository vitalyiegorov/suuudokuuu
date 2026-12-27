import * as Schema from "effect/Schema";

export class ShareLinkError extends Schema.TaggedError<
  ShareLinkError,
  { readonly brand: unique symbol }
>()("SHARE_LINK", {
  cause: Schema.Defect(),
}) {}

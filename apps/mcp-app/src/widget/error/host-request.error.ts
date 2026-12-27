import * as Schema from "effect/Schema";

export class HostRequestError extends Schema.TaggedError<
  HostRequestError,
  { readonly brand: unique symbol }
>()("HOST_REQUEST", {
  cause: Schema.Defect(),
}) {}

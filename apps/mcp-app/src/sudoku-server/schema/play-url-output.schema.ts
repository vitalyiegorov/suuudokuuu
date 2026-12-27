import * as Schema from "effect/Schema";

export const playUrlOutputSchema = Schema.String.annotate({ format: "uri" }).check(
  Schema.makeFilter((value) => URL.canParse(value), { expected: "a valid URL" }),
);

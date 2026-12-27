import * as Schema from "effect/Schema";

export class SplashScreenError extends Schema.TaggedError<
  SplashScreenError,
  { readonly brand: unique symbol }
>()("SPLASH_SCREEN", {
  cause: Schema.Defect(),
}) {}

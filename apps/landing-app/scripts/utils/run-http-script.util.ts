import * as Effect from "effect/Effect";
import * as FetchHttpClient from "effect/http/FetchHttpClient";
import * as HttpClient from "effect/http/HttpClient";
import * as HttpClientError from "effect/http/HttpClientError";

export const unwrapHttpError = (error: unknown): unknown =>
  HttpClientError.isHttpClientError(error) ? error.cause : error;

export const runHttpScript = (
  program: Effect.Effect<void, HttpClientError.HttpClientError, HttpClient.HttpClient>,
  onError: (error: unknown) => void,
): Promise<void> =>
  program
    .pipe(
      Effect.provideService(HttpClient.TracerPropagationEnabled, false),
      Effect.provide(FetchHttpClient.layer),
      Effect.runPromise,
    )
    .catch((error: unknown) => onError(unwrapHttpError(error)));

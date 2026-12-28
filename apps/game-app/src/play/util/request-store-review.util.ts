import { StoreReviewService } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";
import Constants from "expo-constants";
import * as StoreReview from "expo-store-review";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { StoreReviewError } from "../error/store-review.error.ts";

export const requestStoreReview = Effect.gen(function* () {
  if (
    Constants.expoConfig?.extra?.["isE2E"] === true ||
    !(yield* Effect.tryPromise({
      try: () => StoreReview.isAvailableAsync(),
      catch: (cause) => StoreReviewError.make({ cause }),
    }))
  ) {
    return;
  }
  const storeReviewService = yield* StoreReviewService;
  if (yield* storeReviewService.claimAfterWin(Constants.expoConfig?.version ?? "")) {
    yield* Effect.tryPromise({
      try: () => StoreReview.requestReview(),
      catch: (cause) => StoreReviewError.make({ cause }),
    });
  }
}).pipe(Effect.tapCause(logErrorCause), Effect.ignoreCause);

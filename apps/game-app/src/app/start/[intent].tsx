import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import { Redirect, useLocalSearchParams } from "expo-router";

import { isDefined } from "@rnw-community/shared";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { StoreIntentSchema } from "../../shell/schema/store-intent.schema.ts";
import { StoreIntentScreen } from "../../shell/screen/store-intent.screen.ts";

export default function StartPage() {
  const params = useLocalSearchParams<{ intent?: string | string[] }>();
  const intent = Option.getOrUndefined(
    Schema.decodeUnknownOption(StoreIntentSchema)(params.intent),
  );

  return isDefined(intent) ? (
    <StoreIntentScreen intent={intent} />
  ) : (
    <Redirect href={HomeHrefConstant} />
  );
}

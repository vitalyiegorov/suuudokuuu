import * as Effect from "effect/Effect";
import { launchCameraAsync } from "expo-image-picker";

import { ImagePickError } from "../error/image-pick.error.ts";

export const importScreenScanImage = Effect.tryPromise({
  try: () => launchCameraAsync({ mediaTypes: ["images"] }),
  catch: (cause) => ImagePickError.make({ cause }),
}).pipe(Effect.map((result) => (result.canceled ? null : (result.assets[0]?.uri ?? null))));

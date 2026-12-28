import * as Effect from "effect/Effect";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { FileAccessError } from "../../@generic/error/file-access.error.ts";
import { ShareError } from "../../@generic/error/share.error.ts";

export const settingsShareBackupFile = Effect.fn("settingsShareBackupFile")(function* (
  backup: string,
  fileName: string,
) {
  const file = yield* Effect.try({
    try: () => {
      const cacheFile = new File(Paths.cache, fileName);
      cacheFile.create({ overwrite: true });

      return cacheFile;
    },
    catch: (cause) => FileAccessError.make({ cause }),
  });
  yield* Effect.tryPromise({
    try: () => file.write(backup),
    catch: (cause) => FileAccessError.make({ cause }),
  });
  yield* Effect.tryPromise({
    try: () => Sharing.shareAsync(file.uri, { mimeType: "application/json", UTI: "public.json" }),
    catch: (cause) => ShareError.make({ cause }),
  });
});

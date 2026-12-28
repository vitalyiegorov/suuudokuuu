import * as Effect from "effect/Effect";
import { File } from "expo-file-system";

import { FileAccessError } from "../../@generic/error/file-access.error.ts";

export const settingsPickBackupFile = Effect.tryPromise({
  try: () => File.pickFileAsync({ mimeTypes: "application/json" }),
  catch: (cause) => FileAccessError.make({ cause }),
}).pipe(
  Effect.flatMap((picked) =>
    picked.canceled
      ? Effect.succeedNone
      : Effect.tryPromise({
          try: () => picked.result.text(),
          catch: (cause) => FileAccessError.make({ cause }),
        }).pipe(Effect.asSome),
  ),
);

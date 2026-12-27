import * as Effect from "effect/Effect";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

export const settingsShareBackupFile = Effect.fn("settingsShareBackupFile")(function* (
  backup: string,
  fileName: string,
) {
  const file = new File(Paths.cache, fileName);

  yield* Effect.sync(() => {
    file.create({ overwrite: true });
  });
  yield* Effect.promise(() => file.write(backup));
  yield* Effect.promise(() =>
    Sharing.shareAsync(file.uri, { mimeType: "application/json", UTI: "public.json" }),
  );
});

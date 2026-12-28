import * as Effect from "effect/Effect";

import { isDefined } from "@rnw-community/shared";

import { FileAccessError } from "../../@generic/error/file-access.error.ts";

import type * as Option from "effect/Option";

export const settingsPickBackupFile = Effect.callback<Option.Option<string>, FileAccessError>(
  (resume) => {
    const input = document.createElement("input");

    input.type = "file";
    input.accept = "application/json,.json";
    input.addEventListener("change", () => {
      const file = input.files?.item(0);

      resume(
        isDefined(file)
          ? Effect.tryPromise({
              try: () => file.text(),
              catch: (cause) => FileAccessError.make({ cause }),
            }).pipe(Effect.asSome)
          : Effect.succeedNone,
      );
    });
    input.addEventListener("cancel", () => {
      resume(Effect.succeedNone);
    });
    input.click();
  },
);

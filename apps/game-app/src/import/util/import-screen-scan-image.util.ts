import * as Effect from "effect/Effect";
import DocumentScanner, { ScanDocumentResponseStatus } from "react-native-document-scanner-plugin";

import { ImagePickError } from "../error/image-pick.error.ts";

export const importScreenScanImage = Effect.tryPromise({
  try: () => DocumentScanner.scanDocument({ maxNumDocuments: 1, croppedImageQuality: 90 }),
  catch: (cause) => ImagePickError.make({ cause }),
}).pipe(
  Effect.map(({ scannedImages, status }) =>
    status === ScanDocumentResponseStatus.Success ? (scannedImages?.[0] ?? null) : null,
  ),
);

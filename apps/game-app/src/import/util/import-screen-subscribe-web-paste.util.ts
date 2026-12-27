import { emptyFn } from "@rnw-community/shared";

export const importScreenSubscribeWebPaste: (
  onPaste: (text: string) => void,
  onPasteImage: (uri: string) => void,
) => () => void = () => emptyFn;

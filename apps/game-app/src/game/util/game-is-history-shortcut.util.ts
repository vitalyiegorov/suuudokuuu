export const gameIsHistoryShortcut = ({
  code,
  ctrlKey,
  metaKey,
}: {
  readonly code: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
}): boolean => code === "KeyZ" && (metaKey || ctrlKey);

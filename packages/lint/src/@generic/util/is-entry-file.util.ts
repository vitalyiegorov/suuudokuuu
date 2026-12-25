import type { LocationInterface } from "../interface/location.interface.ts";

/** True when the file is one of the configured entry files, or sits inside an entry directory. */
export function isEntryFile(
  location: LocationInterface,
  entryDirs: readonly string[],
  entryFiles: readonly string[],
): boolean {
  return (
    entryFiles.includes(location.repoPath) ||
    entryDirs.some((directory) => location.repoPath.startsWith(`${directory}/`))
  );
}

import type { LocationInterface } from "../interface/location.interface.ts";

/** True when the file sits inside one of the configured framework directories. */
export function isFrameworkFile(
  location: LocationInterface,
  frameworkDirs: readonly string[],
): boolean {
  return frameworkDirs.some((directory) => location.repoPath.startsWith(`${directory}/`));
}

import type { Location } from "../interface/location.interface.ts";

/** True when the file sits inside one of the configured framework directories. */
export function isFrameworkFile(location: Location, frameworkDirs: readonly string[]): boolean {
  return frameworkDirs.some((directory) => location.repoPath.startsWith(`${directory}/`));
}

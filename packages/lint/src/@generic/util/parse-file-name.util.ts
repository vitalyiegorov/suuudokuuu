import type { ParsedFileNameInterface } from "../interface/parsed-file-name.interface.ts";

/** Splits `device-calendar.provider.web.ts` into name, kind, platform and extension. */
export function parseFileName(
  fileName: string,
  platforms: readonly string[],
): ParsedFileNameInterface | undefined {
  const match = /^(.+)\.(tsx?|jsx?|mts|cts|mjs|cjs)$/.exec(fileName);
  if (match === null) {
    return undefined;
  }
  const stem = match[1] ?? "";
  const extension = match[2] ?? "";
  const parts = stem.split(".");
  const last = parts.at(-1);
  const platform =
    parts.length > 1 && last !== undefined && platforms.includes(last) ? last : undefined;
  const rest = platform === undefined ? parts : parts.slice(0, -1);
  const name = rest[0] ?? "";
  if (rest.length === 1) {
    return { name, kind: undefined, platform, extension };
  }
  if (rest.length === 2) {
    // Schema variants share the schema folder and include the operation in the export name.
    const variant = /^(create|update|id|dto|filter)-schema$/.exec(rest[1] ?? "");
    if (variant) {
      return { name: `${name}-${variant[1]}`, kind: "schema", platform, extension };
    }
    return { name, kind: rest[1], platform, extension };
  }
  return undefined;
}

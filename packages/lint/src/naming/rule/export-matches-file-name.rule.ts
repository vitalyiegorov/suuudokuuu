import { DEFAULT_WORKSPACE_ROOTS } from "../../@generic/constant/default-workspace-roots.constant.ts";
import { DEFAULT_PLATFORMS } from "../../@generic/constant/default-platforms.constant.ts";
import { FRAMEWORK_EXPORTS } from "../../@generic/constant/framework-exports.constant.ts";
import { OPTIONS_SCHEMA } from "../../@generic/constant/options-schema.constant.ts";
import type { ParsedFileNameInterface } from "../../@generic/interface/parsed-file-name.interface.ts";
import type { Rule } from "@oxlint/plugins";
import { collectExports } from "../../@generic/util/collect-exports.util.ts";
import { isEntryFile } from "../../@generic/util/is-entry-file.util.ts";
import { isFrameworkFile } from "../../@generic/util/is-framework-file.util.ts";
import { locate } from "../../@generic/util/locate.util.ts";
import { parseFileName } from "../../@generic/util/parse-file-name.util.ts";
import { resolveOption } from "../../@generic/util/resolve-option.util.ts";

/** Kinds whose export carries the kind as a PascalCase suffix: `BookingSchema` in `booking.schema.ts`. */
const DEFAULT_SUFFIX_KINDS: readonly string[] = [
  "schema",
  "error",
  "service",
  "repository",
  "layer",
  "enum",
  "interface",
  "type",
];

/** `type-guard` -> `TypeGuard`. */
const toPascal = (kind: string): string =>
  kind
    .split("-")
    .map((part) => `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`)
    .join("");

/**
 * Kebab-case form of an export name, with a hyphen only at the unambiguous word boundaries:
 * `BookingCard` -> `booking-card`, `MAX_RETRIES` -> `max-retries`, `S3Client` -> `s3-client`.
 * `digitJoin` is what goes between a letter and a digit that touch: `setupI18n` stays `setup-i18n`
 * with an empty join, and becomes `setup-i-?18-?n` with an optional hyphen.
 */
function hyphenate(name: string, digitJoin: string): string {
  return name
    .replaceAll(/([a-z])([A-Z])/g, "$1-$2")
    .replaceAll(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .replaceAll(/([0-9])([A-Z][a-z])/g, "$1-$2")
    .replaceAll(/(?<=[a-zA-Z])(?=[0-9])|(?<=[0-9])(?=[a-zA-Z])/g, digitJoin)
    .replaceAll("_", "-")
    .toLowerCase();
}

const toKebab = (name: string): string => hyphenate(name, "");

/** Anchored matcher: a hyphen between a letter and a digit is optional, so `S3API` matches `s3-api` and `s3api`. */
function toMatcher(name: string): RegExp {
  const source = hyphenate(name, "~").replaceAll(/[^a-z0-9~-]/g, String.raw`\$&`);
  return new RegExp(`^${source.replaceAll("~", "-?")}$`);
}

/** Kebab-case export names a file may carry: `booking`, `booking-style` or `style-booking` for `booking.style.ts`. */
function expectedExportNames(
  parsed: ParsedFileNameInterface,
  suffixKinds: readonly string[],
): readonly string[] {
  if (parsed.kind === undefined) {
    return [parsed.name];
  }
  if (suffixKinds.includes(parsed.kind)) {
    return [`${parsed.name}-${parsed.kind}`];
  }
  return [
    parsed.name,
    `${parsed.name}-${parsed.kind}`,
    `${parsed.kind}-${parsed.name}`,
    `${parsed.name}-${parsed.kind}s`,
  ];
}

export const exportMatchesFileNameRule: Rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "The exported entity's kebab-case name equals the file name, with the kind suffix for schema, error, service, repository, layer, enum, interface and type.",
    },
    schema: OPTIONS_SCHEMA,
  },
  create(context) {
    const roots = resolveOption(context, "workspaceRoots", DEFAULT_WORKSPACE_ROOTS);
    const frameworkDirs = resolveOption(context, "frameworkDirs", []);
    const frameworkExports = resolveOption(context, "frameworkExports", FRAMEWORK_EXPORTS);
    const suffixKinds = resolveOption(context, "suffixKinds", DEFAULT_SUFFIX_KINDS);
    const platforms = resolveOption(context, "platforms", DEFAULT_PLATFORMS);
    const entryDirs = resolveOption(context, "entryDirs", []);
    const entryFiles = resolveOption(context, "entryFiles", []);
    const location = locate(context.filename, roots, context.cwd);
    if (location === undefined || location.area === "other") {
      return {};
    }
    const fileName = location.relative.at(-1) ?? "";
    const parsed = parseFileName(fileName, platforms);
    const isBarrel = location.area === "src" && location.relative.join("/") === "index.ts";
    if (parsed === undefined || isBarrel || parsed.kind === "test") {
      return {};
    }
    if (isEntryFile(location, entryDirs, entryFiles)) {
      return {};
    }
    const isFramework = isFrameworkFile(location, frameworkDirs);
    const expected = expectedExportNames(parsed, suffixKinds);
    const suffix =
      parsed.kind !== undefined && suffixKinds.includes(parsed.kind)
        ? toPascal(parsed.kind)
        : undefined;
    return {
      Program(program) {
        for (const entity of collectExports(program)) {
          if (isFramework && frameworkExports.includes(entity.name)) {
            continue;
          }
          if (entity.name.startsWith("<")) {
            continue;
          }
          const hasSuffix = suffix === undefined || entity.name.endsWith(suffix);
          const matcher = toMatcher(entity.name);
          const matches = expected.some((candidate) => matcher.test(candidate));
          if (hasSuffix && matches) {
            continue;
          }
          context.report({
            node: entity.node,
            message: `Export "${entity.name}" does not match the file name "${fileName}". Rename one so that "${toKebab(entity.name)}" is "${expected[0]}"${suffix === undefined ? "" : ` and the name ends in ${suffix}`} (see AGENTS.md, Names).`,
          });
        }
      },
    };
  },
};

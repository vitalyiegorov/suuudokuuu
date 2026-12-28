import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { $ } from "bun";
import * as Schema from "effect/Schema";

const RepositoryRoot = fileURLToPath(new URL("../../../", import.meta.url));
const AppDirectory = `${RepositoryRoot}apps/game-app`;
const ManifestPaths = [`${RepositoryRoot}package.json`, `${AppDirectory}/package.json`];
const ManifestSchema = Schema.fromJsonString(Schema.Record(Schema.String, Schema.Unknown));
const RuntimeVersionSchema = Schema.fromJsonString(
  Schema.Struct({ runtimeVersion: Schema.String }),
);

const readRuntimeVersion = async (platform: string): Promise<string> => {
  const output =
    await $`bunx --no-install expo-updates runtimeversion:resolve --platform ${platform}`
      .cwd(AppDirectory)
      .env({ ...process.env, APP_VARIANT: "production" })
      .text();

  return `${platform} ${Schema.decodeSync(RuntimeVersionSchema)(output).runtimeVersion}`;
};

const readRuntimeVersions = async (): Promise<string> =>
  (await Promise.all(["ios", "android"].map(readRuntimeVersion))).join(", ");

const readRuntimeVersionsWithProbeVersion = async (): Promise<string> => {
  const manifests = ManifestPaths.map((path) => ({ content: readFileSync(path, "utf8"), path }));

  try {
    for (const { content, path } of manifests) {
      writeFileSync(
        path,
        JSON.stringify({ ...Schema.decodeSync(ManifestSchema)(content), version: "999.0.0" }),
      );
    }

    return await readRuntimeVersions();
  } finally {
    for (const { content, path } of manifests) {
      writeFileSync(path, content);
    }
  }
};

const currentRuntimeVersions = await readRuntimeVersions();
const probeRuntimeVersions = await readRuntimeVersionsWithProbeVersion();

if (currentRuntimeVersions === probeRuntimeVersions) {
  console.info(`A new app version keeps the runtime version: ${currentRuntimeVersions}.`);
} else {
  console.error(
    `A new app version changes the runtime version, so installed apps would get no more updates.\nNow:         ${currentRuntimeVersions}\nNew version: ${probeRuntimeVersions}\nCheck runtimeVersion in apps/game-app/app.config.js and sourceSkips in apps/game-app/fingerprint.config.js.`,
  );
  process.exitCode = 1;
}

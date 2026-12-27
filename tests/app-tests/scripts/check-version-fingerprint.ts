import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { $ } from "bun";
import * as Schema from "effect/Schema";

const RepositoryRoot = fileURLToPath(new URL("../../../", import.meta.url));
const AppDirectory = `${RepositoryRoot}apps/game-app`;
const ManifestPaths = [`${RepositoryRoot}package.json`, `${AppDirectory}/package.json`];
const ManifestSchema = Schema.fromJsonString(Schema.Record(Schema.String, Schema.Unknown));
const FingerprintSchema = Schema.fromJsonString(Schema.Struct({ hash: Schema.String }));

const readFingerprint = async (platform: string): Promise<string> => {
  const output =
    await $`bunx --no-install expo-updates fingerprint:generate --platform ${platform}`
      .cwd(AppDirectory)
      .env({ ...process.env, APP_VARIANT: "production" })
      .text();

  return `${platform} ${Schema.decodeSync(FingerprintSchema)(output).hash}`;
};

const readFingerprints = async (): Promise<string> =>
  (await Promise.all(["ios", "android"].map(readFingerprint))).join(", ");

const readFingerprintsWithProbeVersion = async (): Promise<string> => {
  const manifests = ManifestPaths.map((path) => ({ content: readFileSync(path, "utf8"), path }));

  try {
    for (const { content, path } of manifests) {
      writeFileSync(
        path,
        JSON.stringify({ ...Schema.decodeSync(ManifestSchema)(content), version: "999.0.0" }),
      );
    }

    return await readFingerprints();
  } finally {
    for (const { content, path } of manifests) {
      writeFileSync(path, content);
    }
  }
};

const currentFingerprints = await readFingerprints();
const probeFingerprints = await readFingerprintsWithProbeVersion();

if (currentFingerprints === probeFingerprints) {
  console.info(`A new app version keeps the native fingerprint: ${currentFingerprints}.`);
} else {
  console.error(
    `A new app version changes the native fingerprint, so installed apps would get no more updates.\nNow:         ${currentFingerprints}\nNew version: ${probeFingerprints}\nCheck sourceSkips in apps/game-app/fingerprint.config.js.`,
  );
  process.exitCode = 1;
}

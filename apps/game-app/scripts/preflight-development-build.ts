import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import * as Schema from "effect/Schema";

import { getErrorMessage } from "@rnw-community/shared";

const scriptDirectory = import.meta.dirname;
const appDirectory = dirname(scriptDirectory);
const easConfigurationFile = join(appDirectory, "eas.json");

const jsonIndentation = 2;
const localAppVersionSource = "local";
const developmentBuildNumberPattern = /^[1-9]\d{0,3}\.[1-9]\d?$/u;

const otherFields = [Schema.Record(Schema.String, Schema.Unknown)] as const;

const easConfigurationSchema = Schema.fromJsonString(
  Schema.StructWithRest(
    Schema.Struct({
      cli: Schema.StructWithRest(
        Schema.Struct({ version: Schema.String, appVersionSource: Schema.String }),
        otherFields,
      ),
    }),
    otherFields,
  ),
);

const expoConfigurationSchema = Schema.fromJsonString(
  Schema.Struct({
    ios: Schema.optionalKey(Schema.Struct({ buildNumber: Schema.optionalKey(Schema.String) })),
  }),
);

const readDevelopmentBuildNumber = (): string => {
  const buildNumber = process.env["DEVELOPMENT_BUILD_NUMBER"];

  if (buildNumber === undefined || !developmentBuildNumberPattern.test(buildNumber)) {
    throw new Error(
      "DEVELOPMENT_BUILD_NUMBER must contain a 1-9999 run number and a 1-99 run attempt.",
    );
  }

  return buildNumber;
};

const readEasConfiguration = () =>
  Schema.decodeSync(easConfigurationSchema)(readFileSync(easConfigurationFile, "utf8"));

const setLocalAppVersionSource = (): void => {
  const easConfiguration = readEasConfiguration();
  const localEasConfiguration = {
    ...easConfiguration,
    cli: { ...easConfiguration.cli, appVersionSource: localAppVersionSource },
  };

  writeFileSync(
    easConfigurationFile,
    `${JSON.stringify(localEasConfiguration, null, jsonIndentation)}\n`,
  );
};

const readResolvedExpoConfiguration = () => {
  const output = execFileSync(
    "bunx",
    ["--no-install", "expo", "config", "--type", "public", "--json"],
    {
      cwd: appDirectory,
      encoding: "utf8",
    },
  );
  const documentStartIndex = output.indexOf("{");
  const documentEndIndex = output.lastIndexOf("}");

  if (documentStartIndex === -1 || documentEndIndex < documentStartIndex) {
    throw new Error(`"expo config --type public --json" printed no JSON document:\n${output}`);
  }

  return Schema.decodeSync(expoConfigurationSchema)(
    output.slice(documentStartIndex, documentEndIndex + 1),
  );
};

function main(): void {
  const buildNumber = readDevelopmentBuildNumber();

  setLocalAppVersionSource();

  const resolvedBuildNumber = readResolvedExpoConfiguration().ios?.buildNumber;

  if (resolvedBuildNumber !== buildNumber) {
    throw new Error(
      `Expo resolves ios.buildNumber to "${resolvedBuildNumber ?? "(unset)"}", expected "${buildNumber}".`,
    );
  }

  if (readEasConfiguration().cli.appVersionSource !== localAppVersionSource) {
    throw new Error("The ephemeral iOS development build must use the local app version source.");
  }

  console.info(
    `iOS development build preflight passed: eas.json is local and ios.buildNumber is ${buildNumber}.`,
  );
}

try {
  main();
} catch (error: unknown) {
  console.error(getErrorMessage(error));
  process.exitCode = 1;
}

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "bun:test";
import { readWorkspacePackages } from "../../src/structure/util/read-workspace-packages.util.ts";

test("a malformed manifest fails loudly and names its file", () => {
  const cwd = mkdtempSync(join(tmpdir(), "read-workspace-packages-"));
  try {
    mkdirSync(join(cwd, "packages/broken"), { recursive: true });
    writeFileSync(join(cwd, "packages/broken/package.json"), '{ "name": "@x/broken", }');
    assert.throws(
      () => readWorkspacePackages(cwd, ["packages"]),
      /Malformed .*packages\/broken\/package\.json/,
    );
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test } from "@playwright/test";
import { CatalogueSelectorsEnum } from "@suuudokuuu/game-app/selectors";

import { ServedBuildDirectoriesConstant } from "../src/@generic/constant/served-build-directories.constant.ts";

test("the shipped app has no component catalogue", () => {
  const scripts = readdirSync(ServedBuildDirectoriesConstant.webApp, { recursive: true })
    .map(String)
    .filter((file) => file.endsWith(".js"));

  expect(scripts.length).toBeGreaterThan(0);
  expect(
    scripts.filter((file) =>
      readFileSync(join(ServedBuildDirectoriesConstant.webApp, file), "utf8").includes(
        CatalogueSelectorsEnum.Buttons,
      ),
    ),
  ).toEqual([]);
});

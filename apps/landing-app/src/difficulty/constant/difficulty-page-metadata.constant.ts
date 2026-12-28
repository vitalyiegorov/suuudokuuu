import { DifficultyEnum } from "@suuudokuuu/generator";

import { easySudokuPageMetadata } from "../metadata/easy-sudoku-page.metadata.ts";
import { hardSudokuPageMetadata } from "../metadata/hard-sudoku-page.metadata.ts";
import { hellSudokuPageMetadata } from "../metadata/hell-sudoku-page.metadata.ts";
import { infinitySudokuPageMetadata } from "../metadata/infinity-sudoku-page.metadata.ts";
import { mediumSudokuPageMetadata } from "../metadata/medium-sudoku-page.metadata.ts";
import { newbieSudokuPageMetadata } from "../metadata/newbie-sudoku-page.metadata.ts";
import { nightmareSudokuPageMetadata } from "../metadata/nightmare-sudoku-page.metadata.ts";

import type { PageMetadataInterface } from "../../seo/interface/page-metadata.interface.ts";

export const DIFFICULTY_PAGE_METADATA: Readonly<
  Record<DifficultyEnum, PageMetadataInterface>
> = {
  [DifficultyEnum.Newbie]: newbieSudokuPageMetadata,
  [DifficultyEnum.Easy]: easySudokuPageMetadata,
  [DifficultyEnum.Medium]: mediumSudokuPageMetadata,
  [DifficultyEnum.Hard]: hardSudokuPageMetadata,
  [DifficultyEnum.Nightmare]: nightmareSudokuPageMetadata,
  [DifficultyEnum.Hell]: hellSudokuPageMetadata,
  [DifficultyEnum.Infinity]: infinitySudokuPageMetadata,
};

import { Trans } from "@lingui/react/macro";

import { FAMOUS_PUZZLES } from "../constant/famous-puzzles.constant.ts";
import { aiEscargotPageMetadata } from "../metadata/ai-escargot-page.metadata.ts";
import { easterMonsterPageMetadata } from "../metadata/easter-monster-page.metadata.ts";
import { everestPageMetadata } from "../metadata/everest-page.metadata.ts";
import { goldenNuggetPageMetadata } from "../metadata/golden-nugget-page.metadata.ts";
import { kolkPageMetadata } from "../metadata/kolk-page.metadata.ts";
import { platinumBlondePageMetadata } from "../metadata/platinum-blonde-page.metadata.ts";
import { silverPlatePageMetadata } from "../metadata/silver-plate-page.metadata.ts";

import { HardestSudokuPuzzleRow } from "./hardest-sudoku-puzzle-row.component.tsx";

export const HardestSudokuPuzzlesTable = () => (
  <div className="data-table__scroll">
    <table className="data-table data-table--compact">
      <caption className="data-table__caption">
        <Trans>
          Seven record puzzles, highest published rating first. Each has exactly one solution.
        </Trans>
      </caption>
      <thead>
        <tr>
          <th scope="col">
            <Trans>Puzzle</Trans>
          </th>
          <th scope="col">
            <Trans>Published SE rating</Trans>
          </th>
          <th scope="col">
            <Trans>Clues</Trans>
          </th>
        </tr>
      </thead>
      <tbody>
        <HardestSudokuPuzzleRow metadata={everestPageMetadata} puzzle={FAMOUS_PUZZLES.EVEREST} />
        <HardestSudokuPuzzleRow
          metadata={goldenNuggetPageMetadata}
          puzzle={FAMOUS_PUZZLES.GOLDEN_NUGGET}
        />
        <HardestSudokuPuzzleRow metadata={kolkPageMetadata} puzzle={FAMOUS_PUZZLES.KOLK} />
        <HardestSudokuPuzzleRow
          metadata={silverPlatePageMetadata}
          puzzle={FAMOUS_PUZZLES.SILVER_PLATE}
        />
        <HardestSudokuPuzzleRow
          metadata={platinumBlondePageMetadata}
          puzzle={FAMOUS_PUZZLES.PLATINUM_BLONDE}
        />
        <HardestSudokuPuzzleRow
          metadata={aiEscargotPageMetadata}
          puzzle={FAMOUS_PUZZLES.AI_ESCARGOT}
        />
        <HardestSudokuPuzzleRow
          metadata={easterMonsterPageMetadata}
          puzzle={FAMOUS_PUZZLES.EASTER_MONSTER}
        />
      </tbody>
    </table>
  </div>
);

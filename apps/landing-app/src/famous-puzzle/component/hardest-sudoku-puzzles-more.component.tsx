import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { kolkPageMetadata } from "../metadata/kolk-page.metadata.ts";
import { silverPlatePageMetadata } from "../metadata/silver-plate-page.metadata.ts";

export const HardestSudokuPuzzlesMore = () => (
  <>
    <h3>
      <Trans>More record puzzles: Kolk and Silver Plate</Trans>
    </h3>
    <p>
      <Trans>
        Two more named grids from the Sudoku Players’ Forum list of the hardest known puzzles have
        their own pages, each playable, printable and solved step by step by the same engine as the
        five above: <Link href={buildLocalizedPagePath(kolkPageMetadata)}>Kolk</Link>, rated SE 11.9
        on that list, and{" "}
        <Link href={buildLocalizedPagePath(silverPlatePageMetadata)}>Silver Plate</Link>, rated SE
        11.5.
      </Trans>
    </p>
  </>
);

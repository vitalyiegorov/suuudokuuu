import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import { INFINITY_CORPUS_PUZZLES } from "../../difficulty/constant/infinity-corpus-puzzles.constant.ts";
import { countClues } from "../../puzzle/util/count-clues.util.ts";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";

import type { PageMetadataInterface } from "../../seo/interface/page-metadata.interface.ts";
import type { FamousPuzzleInterface } from "../interface/famous-puzzle.interface.ts";

interface Props {
  readonly metadata: PageMetadataInterface;
  readonly puzzle: FamousPuzzleInterface;
}

export const HardestSudokuPuzzleRow = ({ metadata, puzzle: { givens, name } }: Props) => {
  const rating = INFINITY_CORPUS_PUZZLES.find((entry) => entry.puzzle === givens)?.rating;

  return (
    <tr>
      <th scope="row">
        <Link href={buildLocalizedPagePath(metadata)}>{name}</Link>
      </th>
      <td>{rating ?? <Trans>Not rated</Trans>}</td>
      <td>{countClues(givens)}</td>
    </tr>
  );
};

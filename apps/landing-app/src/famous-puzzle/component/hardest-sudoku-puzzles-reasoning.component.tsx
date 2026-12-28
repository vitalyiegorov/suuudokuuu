import { Plural, Trans } from "@lingui/react/macro";
import { infinityCorpusSize } from "@suuudokuuu/hell-corpus";
import Link from "next/link";

import { hellSudokuPageMetadata } from "../../difficulty/metadata/hell-sudoku-page.metadata.ts";
import { infinitySudokuPageMetadata } from "../../difficulty/metadata/infinity-sudoku-page.metadata.ts";
import { printableHellSudokuPageMetadata } from "../../printable/metadata/printable-hell-sudoku-page.metadata.ts";
import { printableInfinitySudokuPageMetadata } from "../../printable/metadata/printable-infinity-sudoku-page.metadata.ts";
import { seventeenClueSudokuPageMetadata } from "../../rating/metadata/seventeen-clue-sudoku-page.metadata.ts";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { aicPageMetadata } from "../../technique/metadata/aic-page.metadata.ts";
import { nishioForcingChainPageMetadata } from "../../technique/metadata/nishio-forcing-chain-page.metadata.ts";
import { techniquesPageMetadata } from "../../technique/metadata/techniques-page.metadata.ts";
import { xChainPageMetadata } from "../../technique/metadata/x-chain-page.metadata.ts";

export const HardestSudokuPuzzlesReasoning = () => (
  <>
    <h2>
      <Trans>Why the hardest sudoku in the world defeats human solvers</Trans>
    </h2>
    <p>
      <Trans>
        Every pattern technique on Suuudokuuu’s{" "}
        <Link href={buildLocalizedPagePath(techniquesPageMetadata)}>technique index</Link>, up
        through <Link href={buildLocalizedPagePath(aicPageMetadata)}>AIC</Link> and{" "}
        <Link href={buildLocalizedPagePath(xChainPageMetadata)}>X-Chain</Link>, justifies one
        placement or one elimination by reasoning about a fixed, bounded pattern of candidates. The
        puzzles above are built so that no such bounded pattern ever fires. Solving them means
        building a forcing chain or a forcing net — following the consequences of a single
        assumption, sometimes for dozens of steps, until the only way forward is a contradiction
        that rules the assumption out. The index covers the short forcing chains, starting with the{" "}
        <Link href={buildLocalizedPagePath(nishioForcingChainPageMetadata)}>
          Nishio forcing chain
        </Link>
        ; these puzzles need far longer ones. That is qualitatively different work from spotting an
        X-Wing: it is closer to a proof by exhaustive case analysis than to pattern recognition,
        which is exactly why the SE scale keeps climbing past 10.0 for puzzles that a fish-and-wing
        solver simply cannot touch.
      </Trans>
    </p>
    <h2>
      <Trans>Play these puzzles on Suuudokuuu</Trans>
    </h2>
    <p>
      <Plural
        value={infinityCorpusSize}
        one={
          <Trans>
            Suuudokuuu serves the record puzzles themselves in its{" "}
            <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity tier</Link>:
            Everest, Platinum Blonde, AI Escargot, Golden Nugget and the rest of a curated set of #
            grid, each checked for a single solution and reshuffled every game so a familiar puzzle
            never looks the same twice.
          </Trans>
        }
        other={
          <Trans>
            Suuudokuuu serves the record puzzles themselves in its{" "}
            <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity tier</Link>:
            Everest, Platinum Blonde, AI Escargot, Golden Nugget and the rest of a curated set of #
            grids, each checked for a single solution and reshuffled every game so a familiar puzzle
            never looks the same twice.
          </Trans>
        }
      />{" "}
      <Trans>
        Prefer paper? The{" "}
        <Link href={buildLocalizedPagePath(printableInfinitySudokuPageMetadata)}>
          printable Infinity sudoku PDF
        </Link>{" "}
        prints them as originally published.
      </Trans>
    </p>
    <p>
      <Trans>
        For the same family of reasoning in shorter doses, play{" "}
        <Link href={buildLocalizedPagePath(hellSudokuPageMetadata)}>Hell tier</Link>, drawn from a
        bundled corpus that is verified for uniqueness and then filtered to boards that need a
        forcing chain, or print the{" "}
        <Link href={buildLocalizedPagePath(printableHellSudokuPageMetadata)}>Hell sudoku PDF</Link>.
        Hell is hard because of the technique it requires rather than the clue count; seventeen
        clues is a different fact about a puzzle than “hardest,” and the two get confused constantly
        — see the{" "}
        <Link href={buildLocalizedPagePath(seventeenClueSudokuPageMetadata)}>
          17-clue sudoku guide
        </Link>{" "}
        for why minimal and hard are not the same property. Measured on our own scale, Hell sits
        clearly past the generated Nightmare tier and still well below the puzzles on this page.
      </Trans>
    </p>
  </>
);

import { DAILY_ARCHIVE_DATES } from "../../daily/constant/daily-archive-dates.constant.ts";
import { DAILY_ARCHIVE_PAGES_METADATA } from "../../daily/constant/daily-archive-pages-metadata.constant.ts";
import { dailySudokuPageMetadata } from "../../daily/metadata/daily-sudoku-page.metadata.ts";
import { buildDailyPuzzlePageMetadata } from "../../daily/util/build-daily-puzzle-page-metadata.util.ts";
import { easySudokuPageMetadata } from "../../difficulty/metadata/easy-sudoku-page.metadata.ts";
import { hardSudokuPageMetadata } from "../../difficulty/metadata/hard-sudoku-page.metadata.ts";
import { hellSudokuPageMetadata } from "../../difficulty/metadata/hell-sudoku-page.metadata.ts";
import { infinitySudokuPageMetadata } from "../../difficulty/metadata/infinity-sudoku-page.metadata.ts";
import { mediumSudokuPageMetadata } from "../../difficulty/metadata/medium-sudoku-page.metadata.ts";
import { newbieSudokuPageMetadata } from "../../difficulty/metadata/newbie-sudoku-page.metadata.ts";
import { nightmareSudokuPageMetadata } from "../../difficulty/metadata/nightmare-sudoku-page.metadata.ts";
import { sudokuDifficultiesPageMetadata } from "../../difficulty/metadata/sudoku-difficulties-page.metadata.ts";
import { aiEscargotPageMetadata } from "../../famous-puzzle/metadata/ai-escargot-page.metadata.ts";
import { easterMonsterPageMetadata } from "../../famous-puzzle/metadata/easter-monster-page.metadata.ts";
import { everestPageMetadata } from "../../famous-puzzle/metadata/everest-page.metadata.ts";
import { goldenNuggetPageMetadata } from "../../famous-puzzle/metadata/golden-nugget-page.metadata.ts";
import { hardestSudokuPuzzlesPageMetadata } from "../../famous-puzzle/metadata/hardest-sudoku-puzzles-page.metadata.ts";
import { kolkPageMetadata } from "../../famous-puzzle/metadata/kolk-page.metadata.ts";
import { platinumBlondePageMetadata } from "../../famous-puzzle/metadata/platinum-blonde-page.metadata.ts";
import { silverPlatePageMetadata } from "../../famous-puzzle/metadata/silver-plate-page.metadata.ts";
import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { glossaryPageMetadata } from "../../lesson/metadata/glossary-page.metadata.ts";
import { howToPlayPageMetadata } from "../../lesson/metadata/how-to-play-page.metadata.ts";
import { learnSudokuPageMetadata } from "../../lesson/metadata/learn-sudoku-page.metadata.ts";
import { sudokuHintsDemoPageMetadata } from "../../lesson/metadata/sudoku-hints-demo-page.metadata.ts";
import { sudokuReplayPageMetadata } from "../../lesson/metadata/sudoku-replay-page.metadata.ts";
import { sudokuTipsPageMetadata } from "../../lesson/metadata/sudoku-tips-page.metadata.ts";
import { blankSudokuGridPageMetadata } from "../../printable/metadata/blank-sudoku-grid-page.metadata.ts";
import { largePrintSudokuPageMetadata } from "../../printable/metadata/large-print-sudoku-page.metadata.ts";
import { printableEasySudokuPageMetadata } from "../../printable/metadata/printable-easy-sudoku-page.metadata.ts";
import { printableHardSudokuPageMetadata } from "../../printable/metadata/printable-hard-sudoku-page.metadata.ts";
import { printableHellSudokuPageMetadata } from "../../printable/metadata/printable-hell-sudoku-page.metadata.ts";
import { printableInfinitySudokuPageMetadata } from "../../printable/metadata/printable-infinity-sudoku-page.metadata.ts";
import { printableMediumSudokuPageMetadata } from "../../printable/metadata/printable-medium-sudoku-page.metadata.ts";
import { printableNewbieSudokuPageMetadata } from "../../printable/metadata/printable-newbie-sudoku-page.metadata.ts";
import { printableNightmareSudokuPageMetadata } from "../../printable/metadata/printable-nightmare-sudoku-page.metadata.ts";
import { printableSudokuPageMetadata } from "../../printable/metadata/printable-sudoku-page.metadata.ts";
import { aboutPageMetadata } from "../../product/metadata/about-page.metadata.ts";
import { accessibleSudokuPageMetadata } from "../../product/metadata/accessible-sudoku-page.metadata.ts";
import { challengeAFriendPageMetadata } from "../../product/metadata/challenge-a-friend-page.metadata.ts";
import { editorialPolicyPageMetadata } from "../../product/metadata/editorial-policy-page.metadata.ts";
import { privacyPolicyPageMetadata } from "../../product/metadata/privacy-policy-page.metadata.ts";
import { relaxingSudokuPageMetadata } from "../../product/metadata/relaxing-sudoku-page.metadata.ts";
import { sudokuForSeniorsPageMetadata } from "../../product/metadata/sudoku-for-seniors-page.metadata.ts";
import { sudokuInChatGptAndClaudePageMetadata } from "../../product/metadata/sudoku-in-chat-gpt-and-claude-page.metadata.ts";
import { sudokuKeyboardShortcutsPageMetadata } from "../../product/metadata/sudoku-keyboard-shortcuts-page.metadata.ts";
import { sudokuScannerPageMetadata } from "../../product/metadata/sudoku-scanner-page.metadata.ts";
import { termsOfUsePageMetadata } from "../../product/metadata/terms-of-use-page.metadata.ts";
import { trackYourProgressPageMetadata } from "../../product/metadata/track-your-progress-page.metadata.ts";
import { whySuuudokuuuPageMetadata } from "../../product/metadata/why-suuudokuuu-page.metadata.ts";
import { seventeenClueSudokuPageMetadata } from "../../rating/metadata/seventeen-clue-sudoku-page.metadata.ts";
import { sudokuCluesVsDifficultyPageMetadata } from "../../rating/metadata/sudoku-clues-vs-difficulty-page.metadata.ts";
import { sudokuDifficultyRatingPageMetadata } from "../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts";
import { techniqueFrequencyByDifficultyPageMetadata } from "../../rating/metadata/technique-frequency-by-difficulty-page.metadata.ts";
import { solverPageMetadata } from "../../solver/metadata/solver-page.metadata.ts";
import { aicPageMetadata } from "../../technique/metadata/aic-page.metadata.ts";
import { alsXzPageMetadata } from "../../technique/metadata/als-xz-page.metadata.ts";
import { boxLineReductionPageMetadata } from "../../technique/metadata/box-line-reduction-page.metadata.ts";
import { bugPageMetadata } from "../../technique/metadata/bug-page.metadata.ts";
import { cellForcingChainPageMetadata } from "../../technique/metadata/cell-forcing-chain-page.metadata.ts";
import { emptyRectanglePageMetadata } from "../../technique/metadata/empty-rectangle-page.metadata.ts";
import { finnedSwordfishPageMetadata } from "../../technique/metadata/finned-swordfish-page.metadata.ts";
import { finnedXWingPageMetadata } from "../../technique/metadata/finned-x-wing-page.metadata.ts";
import { fullHousePageMetadata } from "../../technique/metadata/full-house-page.metadata.ts";
import { hiddenPairPageMetadata } from "../../technique/metadata/hidden-pair-page.metadata.ts";
import { hiddenQuadPageMetadata } from "../../technique/metadata/hidden-quad-page.metadata.ts";
import { hiddenSinglePageMetadata } from "../../technique/metadata/hidden-single-page.metadata.ts";
import { hiddenTriplePageMetadata } from "../../technique/metadata/hidden-triple-page.metadata.ts";
import { jellyfishPageMetadata } from "../../technique/metadata/jellyfish-page.metadata.ts";
import { nakedPairPageMetadata } from "../../technique/metadata/naked-pair-page.metadata.ts";
import { nakedQuadPageMetadata } from "../../technique/metadata/naked-quad-page.metadata.ts";
import { nakedSinglePageMetadata } from "../../technique/metadata/naked-single-page.metadata.ts";
import { nakedTriplePageMetadata } from "../../technique/metadata/naked-triple-page.metadata.ts";
import { nishioForcingChainPageMetadata } from "../../technique/metadata/nishio-forcing-chain-page.metadata.ts";
import { pointingPairPageMetadata } from "../../technique/metadata/pointing-pair-page.metadata.ts";
import { pointingTriplePageMetadata } from "../../technique/metadata/pointing-triple-page.metadata.ts";
import { regionForcingChainPageMetadata } from "../../technique/metadata/region-forcing-chain-page.metadata.ts";
import { remotePairPageMetadata } from "../../technique/metadata/remote-pair-page.metadata.ts";
import { sashimiSwordfishPageMetadata } from "../../technique/metadata/sashimi-swordfish-page.metadata.ts";
import { sashimiXWingPageMetadata } from "../../technique/metadata/sashimi-x-wing-page.metadata.ts";
import { simpleColoringPageMetadata } from "../../technique/metadata/simple-coloring-page.metadata.ts";
import { skyscraperPageMetadata } from "../../technique/metadata/skyscraper-page.metadata.ts";
import { sueDeCoqPageMetadata } from "../../technique/metadata/sue-de-coq-page.metadata.ts";
import { swordfishPageMetadata } from "../../technique/metadata/swordfish-page.metadata.ts";
import { techniquesPageMetadata } from "../../technique/metadata/techniques-page.metadata.ts";
import { turbotFishPageMetadata } from "../../technique/metadata/turbot-fish-page.metadata.ts";
import { twoStringKitePageMetadata } from "../../technique/metadata/two-string-kite-page.metadata.ts";
import { uniqueRectanglePageMetadata } from "../../technique/metadata/unique-rectangle-page.metadata.ts";
import { wWingPageMetadata } from "../../technique/metadata/w-wing-page.metadata.ts";
import { xChainPageMetadata } from "../../technique/metadata/x-chain-page.metadata.ts";
import { xWingPageMetadata } from "../../technique/metadata/x-wing-page.metadata.ts";
import { xyChainPageMetadata } from "../../technique/metadata/xy-chain-page.metadata.ts";
import { xyWingPageMetadata } from "../../technique/metadata/xy-wing-page.metadata.ts";
import { xyzWingPageMetadata } from "../../technique/metadata/xyz-wing-page.metadata.ts";

import type { PageMetadataInterface } from "../../seo/interface/page-metadata.interface.ts";

export const PAGE_METADATA_REGISTRY: readonly PageMetadataInterface[] = [
  homePageMetadata,
  whySuuudokuuuPageMetadata,
  howToPlayPageMetadata,
  sudokuForSeniorsPageMetadata,
  solverPageMetadata,
  dailySudokuPageMetadata,
  ...DAILY_ARCHIVE_DATES.map(buildDailyPuzzlePageMetadata),
  ...DAILY_ARCHIVE_PAGES_METADATA,
  glossaryPageMetadata,
  sudokuDifficultiesPageMetadata,
  newbieSudokuPageMetadata,
  easySudokuPageMetadata,
  mediumSudokuPageMetadata,
  hardSudokuPageMetadata,
  nightmareSudokuPageMetadata,
  hellSudokuPageMetadata,
  infinitySudokuPageMetadata,
  hardestSudokuPuzzlesPageMetadata,
  aiEscargotPageMetadata,
  easterMonsterPageMetadata,
  goldenNuggetPageMetadata,
  platinumBlondePageMetadata,
  everestPageMetadata,
  kolkPageMetadata,
  silverPlatePageMetadata,
  seventeenClueSudokuPageMetadata,
  sudokuDifficultyRatingPageMetadata,
  sudokuCluesVsDifficultyPageMetadata,
  printableSudokuPageMetadata,
  printableNewbieSudokuPageMetadata,
  printableEasySudokuPageMetadata,
  printableMediumSudokuPageMetadata,
  printableHardSudokuPageMetadata,
  printableNightmareSudokuPageMetadata,
  printableHellSudokuPageMetadata,
  printableInfinitySudokuPageMetadata,
  largePrintSudokuPageMetadata,
  techniquesPageMetadata,
  fullHousePageMetadata,
  nakedSinglePageMetadata,
  hiddenSinglePageMetadata,
  pointingPairPageMetadata,
  pointingTriplePageMetadata,
  boxLineReductionPageMetadata,
  nakedPairPageMetadata,
  nakedTriplePageMetadata,
  nakedQuadPageMetadata,
  hiddenPairPageMetadata,
  hiddenTriplePageMetadata,
  hiddenQuadPageMetadata,
  xWingPageMetadata,
  swordfishPageMetadata,
  jellyfishPageMetadata,
  finnedXWingPageMetadata,
  finnedSwordfishPageMetadata,
  sashimiXWingPageMetadata,
  sashimiSwordfishPageMetadata,
  xyWingPageMetadata,
  xyzWingPageMetadata,
  wWingPageMetadata,
  xChainPageMetadata,
  xyChainPageMetadata,
  simpleColoringPageMetadata,
  aicPageMetadata,
  uniqueRectanglePageMetadata,
  bugPageMetadata,
  nishioForcingChainPageMetadata,
  cellForcingChainPageMetadata,
  regionForcingChainPageMetadata,
  emptyRectanglePageMetadata,
  alsXzPageMetadata,
  sueDeCoqPageMetadata,
  privacyPolicyPageMetadata,
  termsOfUsePageMetadata,
  turbotFishPageMetadata,
  skyscraperPageMetadata,
  twoStringKitePageMetadata,
  remotePairPageMetadata,
  learnSudokuPageMetadata,
  sudokuHintsDemoPageMetadata,
  sudokuReplayPageMetadata,
  sudokuTipsPageMetadata,
  techniqueFrequencyByDifficultyPageMetadata,
  blankSudokuGridPageMetadata,
  relaxingSudokuPageMetadata,
  accessibleSudokuPageMetadata,
  sudokuKeyboardShortcutsPageMetadata,
  challengeAFriendPageMetadata,
  sudokuScannerPageMetadata,
  sudokuInChatGptAndClaudePageMetadata,
  trackYourProgressPageMetadata,
  aboutPageMetadata,
  editorialPolicyPageMetadata,
];

import Link from "next/link";

import { SITE_NAME } from "../../@generic/constant/site-name.constant.ts";
import { SITE_PLAY_URL } from "../../@generic/constant/site-play-url.constant.ts";
import { easySudokuPageMetadata } from "../../difficulty/metadata/easy-sudoku-page.metadata.ts";
import { newbieSudokuPageMetadata } from "../../difficulty/metadata/newbie-sudoku-page.metadata.ts";
import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { sudokuScannerPageMetadata } from "../../product/metadata/sudoku-scanner-page.metadata.ts";
import { trackYourProgressPageMetadata } from "../../product/metadata/track-your-progress-page.metadata.ts";
import { techniqueFrequencyByDifficultyPageMetadata } from "../../rating/metadata/technique-frequency-by-difficulty-page.metadata.ts";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { PageHeader } from "../../seo/component/page-header.component.tsx";
import { solverPageMetadata } from "../../solver/metadata/solver-page.metadata.ts";
import { techniquesPageMetadata } from "../../technique/metadata/techniques-page.metadata.ts";
import { glossaryPageMetadata } from "../metadata/glossary-page.metadata.ts";
import { howToPlayPageMetadata } from "../metadata/how-to-play-page.metadata.ts";
import { learnSudokuPageMetadata } from "../metadata/learn-sudoku-page.metadata.ts";
import { sudokuHintsDemoPageMetadata } from "../metadata/sudoku-hints-demo-page.metadata.ts";
import { sudokuReplayPageMetadata } from "../metadata/sudoku-replay-page.metadata.ts";
import { sudokuTipsPageMetadata } from "../metadata/sudoku-tips-page.metadata.ts";

const BREADCRUMBS = [{ label: "Home", path: homePageMetadata.path }, { label: "Learn sudoku" }];

const FAQ_ENTRIES = [
  {
    question: "How do I start a sudoku puzzle?",
    answer:
      "Look for the row, column or box with the fewest empty cells and work out which digits it still needs. Place a digit only when it has one possible cell, or when a cell has one possible digit. Then check the rows, columns and boxes it touches, because each digit you place narrows down the next one.",
  },
  {
    question: "How long does it take to learn sudoku?",
    answer:
      "The rules take minutes. Solving Newbie and Easy puzzles with singles alone usually follows within a few sessions, and each further technique is its own small step.",
  },
  {
    question: "Do I need to learn every technique?",
    answer:
      "No. Singles carry you through the easiest tiers, and you learn a new technique only when a puzzle stalls. The hint tells you which one applies.",
  },
  {
    question: "Is there a course I have to follow?",
    answer:
      "No. This path is a suggested reading order, not a locked course. Every page works on its own and every puzzle in the game is free.",
  },
];

export const LearnSudokuPage = () => (
  <main>
    <PageHeader metadata={learnSudokuPageMetadata} breadcrumbs={BREADCRUMBS} />
    <p>
      New to sudoku? This guide shows you how to start: learn one rule, solve an easy puzzle without
      guessing, and pick up a new technique only when you get stuck.
    </p>
    <p>
      The fastest way to improve is a short loop: attempt a puzzle, get a hint that explains the
      move, then review what you did. The five steps below put that loop in order. The worked
      examples, hints and replay labels all come from the technique engine that powers {SITE_NAME}.
    </p>
    <h2>Step 1: Learn the rules</h2>
    <p>
      Fill every row, column and 3×3 box with the digits 1 to 9, each exactly once. The{" "}
      <Link href={howToPlayPageMetadata.path}>how to play guide</Link> covers the rules and the
      first two deductions in plain language, and the{" "}
      <Link href={glossaryPageMetadata.path}>glossary</Link> explains the terms you will meet next.
    </p>
    <h2>Step 2: Build the first habits</h2>
    <p>
      Ten habits, from scanning for singles to your first pair patterns, most with a solver-checked
      mini board, are on the <Link href={sudokuTipsPageMetadata.path}>sudoku tips</Link> page.
      Practice them on a <Link href={newbieSudokuPageMetadata.path}>Newbie</Link> puzzle, then an{" "}
      <Link href={easySudokuPageMetadata.path}>Easy</Link> one.
    </p>
    <h2>Step 3: Add one technique at a time</h2>
    <p>
      The <Link href={techniquesPageMetadata.path}>technique library</Link> explains the patterns
      the game detects, with worked examples you can replay on a live board. To see which techniques
      come up most often from Newbie to Hell, read the{" "}
      <Link href={techniqueFrequencyByDifficultyPageMetadata.path}>
        technique frequency by difficulty
      </Link>{" "}
      data.
    </p>
    <h2>Step 4: Let hints teach you</h2>
    <p>
      When you are stuck, a hint should explain, not just fill a cell. The{" "}
      <Link href={sudokuHintsDemoPageMetadata.path}>interactive hint demo</Link> lets you try the
      hint stepper on a live board: it names the technique first, then shows the pattern, then walks
      through the move. Got a puzzle from a book? Paste it into the{" "}
      <Link href={solverPageMetadata.path}>step-by-step solver</Link>, or play it in the app with
      the <Link href={sudokuScannerPageMetadata.path}>sudoku scanner</Link>.
    </p>
    <h2>Step 5: Review your solve</h2>
    <p>
      The app keeps your last 20 finished games per difficulty. Any of them with a saved move record
      can be replayed move by move, and each placement is labelled with the technique the app
      recognized, or as a guess when it found none. Read how on the{" "}
      <Link href={sudokuReplayPageMetadata.path}>review your solve</Link> page, and see the rest of
      your stats on <Link href={trackYourProgressPageMetadata.path}>track your progress</Link>.
    </p>
    <a className="hero__cta" href={SITE_PLAY_URL}>
      Play {SITE_NAME} now
    </a>
    <FaqPage heading="Learn sudoku FAQ" entries={FAQ_ENTRIES} />
  </main>
);

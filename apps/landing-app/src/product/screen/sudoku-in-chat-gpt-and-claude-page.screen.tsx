import Link from "next/link";

import { SITE_AUTHOR_NAME } from "../../@generic/constant/site-author-name.constant.ts";
import { SITE_LINKS } from "../../@generic/constant/site-links.constant.ts";
import { SITE_NAME } from "../../@generic/constant/site-name.constant.ts";
import { dailySudokuPageMetadata } from "../../daily/metadata/daily-sudoku-page.metadata.ts";
import { sudokuDifficultiesPageMetadata } from "../../difficulty/metadata/sudoku-difficulties-page.metadata.ts";
import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { PuzzleBoard } from "../../puzzle/component/puzzle-board.component.tsx";
import { ArticleSchema } from "../../seo/component/article-schema.component.tsx";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { HowTo } from "../../seo/component/how-to.component.tsx";
import { PageHeader } from "../../seo/component/page-header.component.tsx";
import { solverPageMetadata } from "../../solver/metadata/solver-page.metadata.ts";
import { aboutPageMetadata } from "../metadata/about-page.metadata.ts";
import { privacyPolicyPageMetadata } from "../metadata/privacy-policy-page.metadata.ts";
import { sudokuInChatGptAndClaudePageMetadata } from "../metadata/sudoku-in-chat-gpt-and-claude-page.metadata.ts";

const SAMPLE_PUZZLE =
  "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
const CHATGPT_SETUP_ANCHOR = "chatgpt";
const CLAUDE_SETUP_ANCHOR = "claude";

const BREADCRUMBS = [
  { label: "Home", path: homePageMetadata.path },
  { label: "Sudoku in ChatGPT and Claude" },
];

const HOW_TO_STEPS = [
  {
    name: "Add the plugin",
    text: (
      <>
        Add Suuudokuuu once, in <a href={`#${CHATGPT_SETUP_ANCHOR}`}>ChatGPT</a> or in{" "}
        <a href={`#${CLAUDE_SETUP_ANCHOR}`}>Claude</a>.
      </>
    ),
  },
  {
    name: "Ask for a puzzle",
    text: "Name a difficulty, ask for the daily Sudoku, or paste your own grid.",
  },
  {
    name: "Play in the chat",
    text: "A board opens in the conversation. Fill in cells, take notes and press Hint when you are stuck.",
  },
];

const FAQ_ENTRIES = [
  {
    question: "How do I add Suuudokuuu to ChatGPT or Claude?",
    answer: (
      <>
        Open the <a href={SITE_LINKS.CHATGPT_PLUGIN}>Suuudokuuu plugin in ChatGPT</a> or the{" "}
        <a href={SITE_LINKS.CLAUDE_PLUGIN}>Suuudokuuu plugin in Claude</a>, sign in if asked, and
        add it. In Claude, connect Suuudokuuu under Connectors if it isn’t connected already. Then
        ask for a Sudoku in a chat.
      </>
    ),
  },
  {
    question: "Do I need a Suuudokuuu account?",
    answer:
      "No. You need an account with ChatGPT or Claude. Suuudokuuu itself has no account and no sign-in.",
  },
  {
    question: "Can I play a Sudoku I found elsewhere?",
    answer:
      "Yes. Paste 81 cells in row order, using zeros or dots for blanks, and ask Suuudokuuu to open it. The puzzle must have exactly one solution.",
  },
  {
    question: "Which difficulty levels can I ask for?",
    answer:
      "Newbie, Easy, Medium, Hard, Nightmare, Hell and Infinity. A new puzzle defaults to Medium.",
  },
  {
    question: "Is my game saved?",
    answer:
      "Suuudokuuu keeps no copy on its server. ChatGPT or Claude may keep the state of the board with your chat. To keep the puzzle in the full app, choose Open in Suuudokuuu in the menu of the board.",
  },
  {
    question: "Who makes the plugin?",
    answer: (
      <>
        <Link href={aboutPageMetadata.path}>{SITE_AUTHOR_NAME}</Link>, the independent developer of
        Suuudokuuu. OpenAI and Anthropic do not sponsor or endorse it.
      </>
    ),
  },
];

export const SudokuInChatGptAndClaudePage = () => (
  <main className="chat-sudoku">
    <ArticleSchema metadata={sudokuInChatGptAndClaudePageMetadata} />
    <div className="chat-sudoku__hero">
      <div>
        <PageHeader metadata={sudokuInChatGptAndClaudePageMetadata} breadcrumbs={BREADCRUMBS} />
        <p className="chat-sudoku__intro">
          Ask for a Sudoku, and a playable board opens in the chat. Pick one of seven levels, play
          today’s daily puzzle or bring your own grid.
        </p>
        <div className="chat-play-buttons">
          <div className="chat-play-buttons__action">
            <a
              className="technique-embed__action"
              href={SITE_LINKS.CHATGPT_PLUGIN}
              rel="noopener noreferrer"
              target="_blank"
            >
              Add to ChatGPT
            </a>
          </div>
          <div className="chat-play-buttons__action">
            <a
              className="technique-embed__action"
              href={SITE_LINKS.CLAUDE_PLUGIN}
              rel="noopener noreferrer"
              target="_blank"
            >
              Add to Claude
            </a>
          </div>
        </div>
      </div>
      <figure className="chat-sudoku__preview">
        <PuzzleBoard givens={SAMPLE_PUZZLE}>Example Sudoku grid</PuzzleBoard>
      </figure>
    </div>

    <h2>How it works</h2>
    <HowTo name="How to play Sudoku in ChatGPT or Claude" withSchema steps={HOW_TO_STEPS} />

    <h2>Add Suuudokuuu to your chat</h2>
    <div className="chat-sudoku__setup">
      <section id={CHATGPT_SETUP_ANCHOR}>
        <h3>ChatGPT</h3>
        <ol>
          <li>
            Open the{" "}
            <a href={SITE_LINKS.CHATGPT_PLUGIN} rel="noopener noreferrer" target="_blank">
              Suuudokuuu plugin in ChatGPT
            </a>
            , sign in if asked, and add it.
          </li>
          <li>
            Start a chat and ask: <q>Use Suuudokuuu to give me an Easy Sudoku I can play here.</q>
          </li>
        </ol>
        <p>
          The board opens in the chat. Whether you can add the plugin depends on your ChatGPT plan,
          region and workspace.
        </p>
      </section>
      <section id={CLAUDE_SETUP_ANCHOR}>
        <h3>Claude</h3>
        <ol>
          <li>
            Open the{" "}
            <a href={SITE_LINKS.CLAUDE_PLUGIN} rel="noopener noreferrer" target="_blank">
              Suuudokuuu plugin in Claude
            </a>
            , sign in if asked, and press <strong>Add</strong>. Under Connectors, add or connect
            Suuudokuuu if it isn’t connected already.
          </li>
          <li>
            Start a chat and ask: <q>Use Suuudokuuu to give me a Medium Sudoku I can play here.</q>
          </li>
        </ol>
        <p>
          Add the plugin on claude.ai or in the desktop app, on the Free plan or a paid plan. The
          board then opens on the web, on desktop and on mobile. On Team and Enterprise plans, an
          Owner allows the plugin and adds its connector.
        </p>
      </section>
    </div>

    <h2>What you can ask for</h2>
    <div className="chat-sudoku__tools">
      <section>
        <h3>Start a new puzzle</h3>
        <p>
          Pick one of seven{" "}
          <Link href={sudokuDifficultiesPageMetadata.path}>difficulty levels</Link>, from Newbie to
          Infinity. Every puzzle has exactly one solution.
        </p>
        <p>
          <q>Give me a Hard Sudoku I can play here.</q>
        </p>
      </section>
      <section>
        <h3>Play the daily puzzle</h3>
        <p>
          Get the same <Link href={dailySudokuPageMetadata.path}>daily Sudoku</Link> as the website
          and the app. It changes at midnight UTC.
        </p>
        <p>
          <q>Open today’s daily Sudoku.</q>
        </p>
      </section>
      <section>
        <h3>Bring your own grid</h3>
        <p>
          Type or paste a grid from a book, a newspaper or another app and play it on the board. Use
          zeros or dots for blank cells.
        </p>
        <p>
          <q>
            Use Suuudokuuu to play this Sudoku: <code>{SAMPLE_PUZZLE}</code>
          </q>
        </p>
      </section>
      <section>
        <h3>Check and solve a grid</h3>
        <p>
          Find out whether a grid has exactly one solution, and get that solution with its Sudoku
          Explainer rating.
        </p>
        <p>
          <q>
            Check whether this Sudoku has one solution and show me the answer:{" "}
            <code>{SAMPLE_PUZZLE}</code>
          </q>
        </p>
      </section>
      <section>
        <h3>Ask for a logical hint</h3>
        <p>
          Share your puzzle and your progress to learn the next step and the technique behind it.
          The hints use the same techniques as the{" "}
          <Link href={solverPageMetadata.path}>step-by-step solver</Link>.
        </p>
        <p>
          <q>Look at my Sudoku progress and explain the next logical move.</q>
        </p>
      </section>
    </div>

    <h2>Privacy</h2>
    <p>
      The Suuudokuuu server uses the puzzle and any progress you share to answer your request and
      does not store a copy. ChatGPT or Claude decides how long your conversation and the state of
      the board are kept. See the{" "}
      <Link href={privacyPolicyPageMetadata.path}>Suuudokuuu privacy policy</Link> for details.
    </p>

    <FaqPage heading="Sudoku in ChatGPT and Claude FAQ" entries={FAQ_ENTRIES} />
    <p>
      Report an issue with {SITE_NAME} on <a href={`${SITE_LINKS.GITHUB}/issues`}>GitHub</a>.
    </p>
  </main>
);

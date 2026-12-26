import Link from 'next/link';

import { CHAT_PLAY_LINKS } from '../../../play/constants/chat-play-links.constant.ts';
import { ChatHostEnum } from '../../../play/enums/chat-host.enum.ts';
import { PuzzleBoard } from '../../../puzzle/components/puzzle-board/puzzle-board.tsx';
import { ArticleSchema } from '../../../seo/components/article-schema/article-schema.tsx';
import { FaqPage } from '../../../seo/components/faq-page/faq-page.tsx';
import { HowTo } from '../../../seo/components/how-to/how-to.tsx';
import { PageHeader } from '../../../seo/components/page-header/page-header.tsx';
import { SITE_CHATGPT_PLUGIN_URL, SITE_GITHUB_URL, SITE_NAME, SITE_ORIGIN } from '../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../seo/utils/build-page-metadata.util.ts';
import { dailySudokuPageMetadata } from '../daily-sudoku/metadata.ts';
import { homePageMetadata } from '../metadata.ts';
import { privacyPolicyPageMetadata } from '../privacy-policy/metadata.ts';
import { solverPageMetadata } from '../solver/metadata.ts';
import { sudokuDifficultiesPageMetadata } from '../sudoku/metadata.ts';

import { sudokuInChatGptAndClaudePageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuInChatGptAndClaudePageMetadata);

const MCP_URL = `${SITE_ORIGIN}/mcp`;
const SAMPLE_PUZZLE = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
const chatGptSetupAnchor = CHAT_PLAY_LINKS[ChatHostEnum.CHATGPT].setupAnchor;
const claudeSetupAnchor = CHAT_PLAY_LINKS[ChatHostEnum.CLAUDE].setupAnchor;

const BREADCRUMBS = [{ label: 'Home', path: homePageMetadata.path }, { label: 'Sudoku in ChatGPT and Claude' }];

const HOW_TO_STEPS = [
    {
        name: 'Connect Suuudokuuu',
        text: (
            <>
                Add the Suuudokuuu plugin in <a href={`#${chatGptSetupAnchor}`}>ChatGPT</a>, or add <code>{MCP_URL}</code> as a custom
                connector in <a href={`#${claudeSetupAnchor}`}>Claude</a>.
            </>
        )
    },
    {
        name: 'Choose a puzzle',
        text: 'Use Suuudokuuu in a chat. Ask for a new puzzle, request the daily Sudoku, or paste your own grid.'
    },
    { name: 'Play in the conversation', text: 'Fill cells and take notes on the board. Ask for a logical hint when you get stuck.' }
];

const FAQ_ENTRIES = [
    {
        question: 'Do I need a Suuudokuuu account?',
        answer: 'You connect through ChatGPT or Claude. Suuudokuuu requires no separate account or API key.'
    },
    {
        question: 'Can I play a Sudoku I found elsewhere?',
        answer: 'Yes. Paste 81 cells in row order, using zeros or dots for blanks, and ask Suuudokuuu to open it. The puzzle must have exactly one solution.'
    },
    {
        question: 'Is my game saved?',
        answer: 'Suuudokuuu keeps no server copy. Your chat host may retain the widget state. To keep the puzzle in the full app, follow the puzzle link returned by the tool.'
    },
    {
        question: 'Which difficulty levels can I ask for?',
        answer: 'Newbie, Easy, Medium, Hard, Nightmare, Hell and Infinity. A new puzzle defaults to Medium.'
    },
    {
        question: 'How do I add Suuudokuuu?',
        answer: (
            <>
                In ChatGPT, add the <a href={SITE_CHATGPT_PLUGIN_URL}>Suuudokuuu plugin</a>. In Claude, add <code>{MCP_URL}</code> as a
                custom connector without authentication.
            </>
        )
    }
];

const SudokuInChatGptAndClaudePage = () => (
    <main className="chat-sudoku">
        <ArticleSchema metadata={sudokuInChatGptAndClaudePageMetadata} />
        <div className="chat-sudoku__hero">
            <div>
                <PageHeader metadata={sudokuInChatGptAndClaudePageMetadata} breadcrumbs={BREADCRUMBS} />
                <p className="chat-sudoku__intro">
                    Open an interactive Sudoku board in your conversation. Play today’s puzzle, choose a difficulty, or bring a grid you’re
                    already working on.
                </p>
                <div className="chat-play-buttons">
                    <div className="chat-play-buttons__action">
                        <a className="technique-embed__action" href={SITE_CHATGPT_PLUGIN_URL} rel="noopener noreferrer" target="_blank">
                            Add to ChatGPT
                        </a>
                    </div>
                    <div className="chat-play-buttons__action">
                        <a className="technique-embed__action" href={`${sudokuInChatGptAndClaudePageMetadata.path}#${claudeSetupAnchor}`}>
                            Set up in Claude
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

        <h2>What you can ask for</h2>
        <div className="chat-sudoku__tools">
            <section>
                <h3>Start a new puzzle</h3>
                <p>
                    <code>new_sudoku</code> opens a board at one of seven{' '}
                    <Link href={sudokuDifficultiesPageMetadata.path}>difficulty levels</Link>. The default is Medium.
                </p>
                <p>
                    <q>Give me a Hard Sudoku I can play here.</q>
                </p>
            </section>
            <section>
                <h3>Play the daily puzzle</h3>
                <p>
                    <code>daily_sudoku</code> opens the same <Link href={dailySudokuPageMetadata.path}>daily Sudoku</Link> as the website
                    and app for the current UTC date.
                </p>
                <p>
                    <q>Open today’s daily Sudoku.</q>
                </p>
            </section>
            <section>
                <h3>Bring your own grid</h3>
                <p>
                    <code>play_sudoku</code> opens your pasted grid as a playable board if it has exactly one solution. Use zeros or dots
                    for blank cells.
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
                    <code>solve_sudoku</code> checks whether a grid has exactly one solution, then returns that solution and its Sudoku
                    Explainer rating.
                </p>
                <p>
                    <q>
                        Check whether this Sudoku has one solution and show me the answer: <code>{SAMPLE_PUZZLE}</code>
                    </q>
                </p>
            </section>
            <section>
                <h3>Ask for a logical hint</h3>
                <p>
                    <code>next_hint</code> uses your puzzle and any progress you share to explain the next logical placement. It uses the
                    same techniques as the <Link href={solverPageMetadata.path}>step-by-step solver</Link>.
                </p>
                <p>
                    <q>Look at my Sudoku progress and explain the next logical move.</q>
                </p>
            </section>
        </div>

        <h2>Set up Suuudokuuu</h2>
        <div className="chat-sudoku__setup">
            <section id={chatGptSetupAnchor}>
                <h3>ChatGPT</h3>
                <p>
                    Open the{' '}
                    <a href={SITE_CHATGPT_PLUGIN_URL} rel="noopener noreferrer" target="_blank">
                        Suuudokuuu plugin page
                    </a>
                    , add the plugin, and ask ChatGPT for a Sudoku.
                </p>
            </section>
            <section id={claudeSetupAnchor}>
                <h3>Claude</h3>
                <p className="chat-sudoku__menu">Settings → Connectors → Add custom connector</p>
                <p>
                    Server address: <code className="chat-sudoku__endpoint">{MCP_URL}</code>
                </p>
                <p>
                    Name the connector Suuudokuuu, enter the server address, and choose <strong>No sign in</strong> if prompted. Add the
                    connector, enable it in your chat, and ask Claude for a Sudoku. Menu labels can vary by workspace.
                </p>
                <p>
                    <a href="https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp">
                        Claude setup help
                    </a>
                </p>
            </section>
        </div>

        <h2>Privacy</h2>
        <p>
            The Suuudokuuu server uses the puzzle and any progress you share to answer the tool request and does not store a copy. Your chat
            host controls conversation retention and any widget state it saves. See the{' '}
            <Link href={privacyPolicyPageMetadata.path}>Suuudokuuu privacy policy</Link> for details.
        </p>

        <FaqPage heading="Sudoku in ChatGPT and Claude FAQ" entries={FAQ_ENTRIES} />
        <p>
            Report an issue with {SITE_NAME} on <a href={`${SITE_GITHUB_URL}/issues`}>GitHub</a>.
        </p>
    </main>
);

export default SudokuInChatGptAndClaudePage;

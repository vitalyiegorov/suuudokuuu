import Link from 'next/link';

import { ArticleSchema } from '../../../seo/components/article-schema/article-schema';
import { BreadcrumbListItem } from '../../../seo/components/breadcrumb-list-item/breadcrumb-list-item';
import { FaqAnswer } from '../../../seo/components/faq-answer/faq-answer';
import { FaqHeading } from '../../../seo/components/faq-heading/faq-heading';
import { FaqPage } from '../../../seo/components/faq-page/faq-page';
import { FaqQuestion } from '../../../seo/components/faq-question/faq-question';
import { Faq } from '../../../seo/components/faq/faq';
import { HowToStep } from '../../../seo/components/how-to-step/how-to-step';
import { HowTo } from '../../../seo/components/how-to/how-to';
import { PageHeader } from '../../../seo/components/page-header/page-header';
import { SITE_GITHUB_URL, SITE_NAME, SITE_ORIGIN } from '../../../seo/constants/site.constant';
import { buildPageMetadata } from '../../../seo/utils/build-page-metadata.util';
import { TechniqueSummary } from '../../../techniques/components/technique-summary/technique-summary';
import { homePageMetadata } from '../metadata';
import { privacyPolicyPageMetadata } from '../privacy-policy/metadata';
import { solverPageMetadata } from '../solver/metadata';
import { sudokuDifficultiesPageMetadata } from '../sudoku/metadata';

import { sudokuInChatGptAndClaudePageMetadata } from './metadata';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuInChatGptAndClaudePageMetadata);

const MCP_URL = `${SITE_ORIGIN}/mcp`;
const ISSUES_URL = `${SITE_GITHUB_URL}/issues`;

const SudokuInChatGptAndClaudePage = () => (
    <main>
        <ArticleSchema metadata={sudokuInChatGptAndClaudePageMetadata} />
        <PageHeader metadata={sudokuInChatGptAndClaudePageMetadata}>
            <BreadcrumbListItem path={homePageMetadata.path}>Home</BreadcrumbListItem>
            <BreadcrumbListItem>Sudoku in ChatGPT and Claude</BreadcrumbListItem>
        </PageHeader>
        <p>
            {SITE_NAME} is available as an app in ChatGPT and as a connector in Claude. Ask for a puzzle and a playable Sudoku board opens
            in the conversation. You can also paste a grid to check or solve it, or ask for the next logical hint on a puzzle you are
            working on.
        </p>
        <TechniqueSummary>
            <ul>
                <li>
                    Four tools: a new puzzle at a difficulty you choose, the daily puzzle, a grid check and solution, and the next hint.
                </li>
                <li>The board is playable inside the chat, and every puzzle has exactly one solution.</li>
                <li>No account and no sign-in. Nothing you play or paste is stored.</li>
                <li>The same puzzle engine, solver and difficulty rating as the game itself.</li>
            </ul>
        </TechniqueSummary>
        <h2>What the tools do</h2>
        <h3>New Sudoku</h3>
        <p>
            <code>new_sudoku</code> generates a puzzle at one of the seven{' '}
            <Link href={sudokuDifficultiesPageMetadata.path}>difficulty levels</Link>, from Newbie to Infinity, and shows it as a playable
            board. The default is Medium. The result also carries a link that opens the same puzzle in the game.
        </p>
        <p>Example prompt: “Give me a hard Sudoku I can play here.”</p>
        <h3>Daily Sudoku</h3>
        <p>
            <code>daily_sudoku</code> returns the puzzle of the current UTC day, the same one the game and the daily archive on this site
            show for that date.
        </p>
        <p>Example prompt: “Open today’s daily Sudoku.”</p>
        <h3>Solve Sudoku</h3>
        <p>
            <code>solve_sudoku</code> takes a pasted grid, with digits for clues and zeros or dots for blank cells. It reports whether the
            grid is valid and has exactly one solution, and for a unique grid it returns the solution and its Sudoku Explainer difficulty
            rating.
        </p>
        <p>
            Example prompt: “Is this grid valid and does it have only one solution?
            530070000600195000098000060800060003400803001700020006060000280000419005000080079”
        </p>
        <h3>Next hint</h3>
        <p>
            <code>next_hint</code> takes a puzzle and, optionally, your progress so far, and explains the next logical step: the technique
            behind it and the cells it affects. It follows the same technique ladder as the{' '}
            <Link href={solverPageMetadata.path}>step-by-step solver</Link>.
        </p>
        <p>Example prompt: “I am stuck on this puzzle. What is the next logical step, and why?”</p>
        <h2>How to add it</h2>
        <HowTo name="How to use Suuudokuuu in ChatGPT or Claude">
            <HowToStep name="In ChatGPT">
                Open the app directory and search for “Suuudokuuu”. Add it, then ask for a puzzle in any conversation.
            </HowToStep>
            <HowToStep name="In Claude">
                Open the connectors directory and search for “Suuudokuuu”. Add it, then ask for a puzzle in any conversation.
            </HowToStep>
            <HowToStep name="With a custom connector">
                In either product you can add a custom connector or custom app and give it this address: <code>{MCP_URL}</code>. It needs no
                sign-in and no API key.
            </HowToStep>
        </HowTo>
        <h2>Your data</h2>
        <p>
            There is no account and no sign-in. The board state lives only in the chat widget on your screen, and nothing about your play is
            stored on our side. What the server receives, and what it does not, is described in the{' '}
            <Link href={privacyPolicyPageMetadata.path}>privacy policy</Link>.
        </p>
        <h2>Support</h2>
        <p>
            Questions, bugs and requests go to the public <a href={ISSUES_URL}>issue tracker</a>. The code for the endpoint is in the same
            repository as the game.
        </p>
        <FaqPage>
            <FaqHeading>Sudoku in ChatGPT and Claude FAQ</FaqHeading>
            <Faq>
                <FaqQuestion>Do I need an account to use {SITE_NAME} in ChatGPT or Claude?</FaqQuestion>
                <FaqAnswer>No. There is no account, no sign-in and no API key.</FaqAnswer>
            </Faq>
            <Faq>
                <FaqQuestion>Is my game saved?</FaqQuestion>
                <FaqAnswer>
                    No. The board state lives only in the chat widget, and the server keeps no copy. To keep a puzzle, open the link the
                    tool returns and continue in the game.
                </FaqAnswer>
            </Faq>
            <Faq>
                <FaqQuestion>Which difficulty levels can I ask for?</FaqQuestion>
                <FaqAnswer>Newbie, Easy, Medium, Hard, Nightmare, Hell and Infinity. If you do not name one, you get Medium.</FaqAnswer>
            </Faq>
            <Faq>
                <FaqQuestion>What address do I use for a custom connector?</FaqQuestion>
                <FaqAnswer>Use {MCP_URL}. It is a remote server over streamable HTTP and it needs no authentication.</FaqAnswer>
            </Faq>
            <Faq>
                <FaqQuestion>Can it change or delete anything?</FaqQuestion>
                <FaqAnswer>
                    No. All four tools are read-only: they generate, check, solve and explain, and they write nothing anywhere.
                </FaqAnswer>
            </Faq>
        </FaqPage>
    </main>
);

export default SudokuInChatGptAndClaudePage;

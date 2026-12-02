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
            Add {SITE_NAME} as a custom app in ChatGPT or a custom connector in Claude. Ask for a puzzle to open a playable Sudoku board in
            the conversation. You can also paste a grid to check or solve it, or ask for the next logical hint.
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
            <code>next_hint</code> takes a puzzle and, optionally, your progress so far. It explains the next logical placement and includes
            the techniques and cells involved in any preceding candidate eliminations. It uses the same techniques as the{' '}
            <Link href={solverPageMetadata.path}>step-by-step solver</Link>.
        </p>
        <p>Example prompt: “I am stuck on this puzzle. What is the next logical step, and why?”</p>
        <h2>How to add it</h2>
        <HowTo name="How to use Suuudokuuu in ChatGPT or Claude">
            <HowToStep name="Add a custom app in ChatGPT">
                On ChatGPT web, open Plugins, select the plus button, then choose Add custom MCP server. If you see Apps settings instead,
                enable Developer Mode if prompted and select Create. Name it {SITE_NAME}, enter <code>{MCP_URL}</code> as the MCP server
                URL, and choose no authentication. Add it to a new chat and ask for a puzzle.
            </HowToStep>
            <HowToStep name="Add a custom connector in Claude">
                On Claude web or desktop, open Settings and go to Connectors, or open Customize and go to Connectors if that is where your
                version shows them. Select Add, then Add custom connector. Name it {SITE_NAME} and enter <code>{MCP_URL}</code>. Choose No
                sign in, add the connector, then enable it in your chat and ask for a puzzle.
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
                <FaqQuestion>Do I need a {SITE_NAME} account?</FaqQuestion>
                <FaqAnswer>The custom app and connector work without a separate account, sign-in or API key.</FaqAnswer>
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
                <FaqQuestion>What address do I use for a custom app or connector?</FaqQuestion>
                <FaqAnswer>
                    Use <code>{MCP_URL}</code> in either host. Choose no authentication.
                </FaqAnswer>
            </Faq>
            <Faq>
                <FaqQuestion>How do I add {SITE_NAME} from a directory?</FaqQuestion>
                <FaqAnswer>
                    Once {SITE_NAME} is listed in the ChatGPT app directory or the Claude connectors directory, search for “{SITE_NAME}” in
                    that directory and add it from the listing. You can use the custom setup above in the meantime.
                </FaqAnswer>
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

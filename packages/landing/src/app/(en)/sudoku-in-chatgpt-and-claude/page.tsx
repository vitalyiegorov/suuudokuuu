import { globSync } from 'node:fs';
import { join } from 'node:path';

import { DifficultyEnum } from '@suuudokuuu/generator';
import Image from 'next/image';
import Link from 'next/link';

import { isDefined } from '@rnw-community/shared';

import { ChatPlayButtons } from '../../../play/components/chat-play-buttons/chat-play-buttons';
import { CHAT_PLAY_LINKS } from '../../../play/constants/chat-play-links.constant';
import { ChatHostEnum } from '../../../play/enums/chat-host.enum';
import { PuzzleBoard } from '../../../puzzle/components/puzzle-board/puzzle-board';
import { ArticleSchema } from '../../../seo/components/article-schema/article-schema';
import { BreadcrumbListItem } from '../../../seo/components/breadcrumb-list-item/breadcrumb-list-item';
import { FaqAnswer } from '../../../seo/components/faq-answer/faq-answer';
import { FaqHeading } from '../../../seo/components/faq-heading/faq-heading';
import { FaqPage } from '../../../seo/components/faq-page/faq-page';
import { FaqQuestion } from '../../../seo/components/faq-question/faq-question';
import { Faq } from '../../../seo/components/faq/faq';
import { HowToStep } from '../../../seo/components/how-to-step/how-to-step';
import { HowTo } from '../../../seo/components/how-to/how-to';
import { JsonLd } from '../../../seo/components/json-ld/json-ld';
import { PageHeader } from '../../../seo/components/page-header/page-header';
import { SCHEMA_CONTEXT } from '../../../seo/constants/schema.constant';
import { SITE_GITHUB_URL, SITE_NAME, SITE_ORIGIN } from '../../../seo/constants/site.constant';
import { buildPageMetadata } from '../../../seo/utils/build-page-metadata.util';
import { extractNodeText } from '../../../seo/utils/extract-node-text.util';
import { findSlots } from '../../../seo/utils/find-slots.util';
import { dailySudokuPageMetadata } from '../daily-sudoku/metadata';
import { homePageMetadata } from '../metadata';
import { privacyPolicyPageMetadata } from '../privacy-policy/metadata';
import { solverPageMetadata } from '../solver/metadata';
import { sudokuDifficultiesPageMetadata } from '../sudoku/metadata';

import { sudokuInChatGptAndClaudePageMetadata } from './metadata';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuInChatGptAndClaudePageMetadata);

const MCP_URL = `${SITE_ORIGIN}/mcp`;
const SAMPLE_PUZZLE = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
const HOW_TO_NAME = 'How to play Sudoku in ChatGPT or Claude';

const chatGptSetupAnchor = CHAT_PLAY_LINKS[ChatHostEnum.CHATGPT].setupAnchor;
const claudeSetupAnchor = CHAT_PLAY_LINKS[ChatHostEnum.CLAUDE].setupAnchor;

const steps = [
    <HowToStep key="connect" name="Connect Suuudokuuu">
        Add <code>{MCP_URL}</code> as a custom app in <a href={`#${chatGptSetupAnchor}`}>ChatGPT</a> or a custom connector in{' '}
        <a href={`#${claudeSetupAnchor}`}>Claude</a>.
    </HowToStep>,
    <HowToStep key="pick" name="Choose a puzzle">
        Enable Suuudokuuu in a chat. Ask for a new puzzle, request the daily Sudoku, or paste your own grid.
    </HowToStep>,
    <HowToStep key="play" name="Play in the conversation">
        Fill cells and take notes on the board. Ask for a logical hint when you get stuck.
    </HowToStep>
];

const howToSchema = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'HowTo',
    name: HOW_TO_NAME,
    step: findSlots(steps, HowToStep).map(({ props: { children, name } }) => ({
        '@type': 'HowToStep',
        name,
        text: extractNodeText(children)
    }))
};

const SudokuInChatGptAndClaudePage = () => {
    const screenshot = globSync('screens/chatgpt-board-*.png', { cwd: join(process.cwd(), 'public') })
        .sort()
        .at(0);
    const boardPreview = isDefined(screenshot) ? (
        <Image alt="The Suuudokuuu board in a ChatGPT conversation" fill sizes="(max-width: 43rem) 100vw, 22rem" src={`/${screenshot}`} />
    ) : (
        <PuzzleBoard givens={SAMPLE_PUZZLE}>Example Sudoku grid</PuzzleBoard>
    );

    return (
        <main className="chat-sudoku">
            <ArticleSchema metadata={sudokuInChatGptAndClaudePageMetadata} />
            <JsonLd data={howToSchema} />
            <div className="chat-sudoku__hero">
                <div>
                    <PageHeader metadata={sudokuInChatGptAndClaudePageMetadata}>
                        <BreadcrumbListItem path={homePageMetadata.path}>Home</BreadcrumbListItem>
                        <BreadcrumbListItem>Sudoku in ChatGPT and Claude</BreadcrumbListItem>
                    </PageHeader>
                    <p className="chat-sudoku__intro">
                        Open an interactive Sudoku board in your conversation. Play today’s puzzle, choose a difficulty, or bring a grid
                        you’re already working on.
                    </p>
                    <ChatPlayButtons difficulty={DifficultyEnum.Medium} />
                </div>
                <figure className="chat-sudoku__preview">{boardPreview}</figure>
            </div>

            <h2>How it works</h2>
            <HowTo name={HOW_TO_NAME}>{steps}</HowTo>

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
                        <code>daily_sudoku</code> opens the same <Link href={dailySudokuPageMetadata.path}>daily Sudoku</Link> as the
                        website and app for the current UTC date.
                    </p>
                    <p>
                        <q>Open today’s daily Sudoku.</q>
                    </p>
                </section>
                <section>
                    <h3>Bring your own grid</h3>
                    <p>
                        <code>play_sudoku</code> opens your pasted grid as a playable board if it has exactly one solution. Use zeros or
                        dots for blank cells.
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
                        <code>next_hint</code> uses your puzzle and any progress you share to explain the next logical placement. It uses
                        the same techniques as the <Link href={solverPageMetadata.path}>step-by-step solver</Link>.
                    </p>
                    <p>
                        <q>Look at my Sudoku progress and explain the next logical move.</q>
                    </p>
                </section>
            </div>

            <h2>Set up Suuudokuuu</h2>
            <p>
                Use the same server address in either host: <code className="chat-sudoku__endpoint">{MCP_URL}</code>
            </p>
            <div className="chat-sudoku__setup">
                <section id={chatGptSetupAnchor}>
                    <h3>ChatGPT</h3>
                    <p className="chat-sudoku__menu">Plugins → Add → Custom MCP server</p>
                    <p>
                        On ChatGPT web, name the connection Suuudokuuu, enter the server address, and select{' '}
                        <strong>No authentication</strong>. Create the plugin and enable it in your chat. Availability depends on your
                        account and workspace permissions.
                    </p>
                    <p>
                        <a href="https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt">
                            ChatGPT setup help
                        </a>
                    </p>
                </section>
                <section id={claudeSetupAnchor}>
                    <h3>Claude</h3>
                    <p className="chat-sudoku__menu">Settings → Connectors → Add custom connector</p>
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
                The Suuudokuuu server uses the puzzle and any progress you share to answer the tool request and does not store a copy. Your
                chat host controls conversation retention and any widget state it saves. See the{' '}
                <Link href={privacyPolicyPageMetadata.path}>Suuudokuuu privacy policy</Link> for details.
            </p>

            <FaqPage>
                <FaqHeading>Sudoku in ChatGPT and Claude FAQ</FaqHeading>
                <Faq>
                    <FaqQuestion>Do I need a Suuudokuuu account?</FaqQuestion>
                    <FaqAnswer>You connect through ChatGPT or Claude. Suuudokuuu requires no separate account or API key.</FaqAnswer>
                </Faq>
                <Faq>
                    <FaqQuestion>Can I play a Sudoku I found elsewhere?</FaqQuestion>
                    <FaqAnswer>
                        Yes. Paste 81 cells in row order, using zeros or dots for blanks, and ask Suuudokuuu to open it. The puzzle must
                        have exactly one solution.
                    </FaqAnswer>
                </Faq>
                <Faq>
                    <FaqQuestion>Is my game saved?</FaqQuestion>
                    <FaqAnswer>
                        Suuudokuuu keeps no server copy. Your chat host may retain the widget state. To keep the puzzle in the full app,
                        follow the puzzle link returned by the tool.
                    </FaqAnswer>
                </Faq>
                <Faq>
                    <FaqQuestion>Which difficulty levels can I ask for?</FaqQuestion>
                    <FaqAnswer>Newbie, Easy, Medium, Hard, Nightmare, Hell and Infinity. A new puzzle defaults to Medium.</FaqAnswer>
                </Faq>
                <Faq>
                    <FaqQuestion>What address do I use for the connection?</FaqQuestion>
                    <FaqAnswer>
                        Use <code>{MCP_URL}</code> in either host. Choose the option for a connection without authentication.
                    </FaqAnswer>
                </Faq>
            </FaqPage>
            <p>
                Report an issue with {SITE_NAME} on <a href={`${SITE_GITHUB_URL}/issues`}>GitHub</a>.
            </p>
        </main>
    );
};

export default SudokuInChatGptAndClaudePage;

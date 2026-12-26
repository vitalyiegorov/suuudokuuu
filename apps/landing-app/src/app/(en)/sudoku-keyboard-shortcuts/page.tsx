import Link from 'next/link';

import { SITE_NAME } from '../../../@generic/constant/site-name.constant.ts';
import { homePageMetadata } from '../../../home/metadata/home-page.metadata.ts';
import { sudokuTipsPageMetadata } from '../../../lesson/metadata/sudoku-tips-page.metadata.ts';
import { OpenInApp } from '../../../product/component/open-in-app.component.tsx';
import { accessibleSudokuPageMetadata } from '../../../product/metadata/accessible-sudoku-page.metadata.ts';
import { sudokuKeyboardShortcutsPageMetadata } from '../../../product/metadata/sudoku-keyboard-shortcuts-page.metadata.ts';
import { ArticleSchema } from '../../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../../seo/component/page-header.component.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';
import { TechniqueSummary } from '../../../technique/component/technique-summary.component.tsx';
import { techniquesPageMetadata } from '../../../technique/metadata/techniques-page.metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuKeyboardShortcutsPageMetadata);

const BREADCRUMBS = [{ label: 'Home', path: homePageMetadata.path }, { label: 'Sudoku keyboard shortcuts' }];

const FAQ_ENTRIES = [
    {
        question: 'How do I write pencil marks with the keyboard?',
        answer: 'Press N or Space to switch to notes mode and then press digits, or hold Shift while pressing a digit to toggle a single note without leaving digit mode.'
    },
    {
        question: 'Is there a keyboard shortcut for undo?',
        answer: 'On the web, Ctrl+Z or Cmd+Z undoes and adding Shift redoes. Undo is not available in challenge runs.'
    },
    {
        question: 'Can I clear a cell with Backspace?',
        answer: 'No. Backspace and Delete are not bound. Use undo, or press a note’s digit again to remove that note.'
    }
];

const SudokuKeyboardShortcutsPage = () => (
    <main>
        <ArticleSchema metadata={sudokuKeyboardShortcutsPageMetadata} />
        <PageHeader metadata={sudokuKeyboardShortcutsPageMetadata} breadcrumbs={BREADCRUMBS} />
        <p>
            {SITE_NAME} can be played entirely from the keyboard. The tables below list every shortcut as shipped: the full set in the web
            version, and the smaller set the iPhone and iPad app recognises from a hardware keyboard.
        </p>
        <TechniqueSummary>
            <ul>
                <li>
                    Arrow keys move the selection, <span className="key-cap">1</span> to <span className="key-cap">9</span> enter a digit.
                </li>
                <li>
                    <span className="key-cap">Space</span> or <span className="key-cap">N</span> switches between digits and notes on the
                    web; <span className="key-cap">Shift</span> + digit writes one note without switching.
                </li>
                <li>
                    <span className="key-cap">Ctrl</span> or <span className="key-cap">⌘</span> + <span className="key-cap">Z</span> undoes,
                    adding <span className="key-cap">Shift</span> redoes.
                </li>
            </ul>
        </TechniqueSummary>
        <h2>Web shortcuts</h2>
        <div className="data-table__scroll">
            <table className="data-table">
                <caption className="data-table__caption">Shortcuts in the web version of the game screen.</caption>
                <thead>
                    <tr>
                        <th scope="col">Key</th>
                        <th scope="col">Action</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <th scope="row">
                            <span className="key-cap">↑</span> <span className="key-cap">↓</span> <span className="key-cap">←</span>{' '}
                            <span className="key-cap">→</span>
                        </th>
                        <td>Move the selected cell; the selection stops at the edge of the board</td>
                    </tr>
                    <tr>
                        <th scope="row">
                            <span className="key-cap">1</span> to <span className="key-cap">9</span> (also the numeric keypad)
                        </th>
                        <td>Enter the digit in the selected cell, or toggle it as a note when notes mode is on</td>
                    </tr>
                    <tr>
                        <th scope="row">
                            <span className="key-cap">Shift</span> + <span className="key-cap">1</span> to{' '}
                            <span className="key-cap">9</span>
                        </th>
                        <td>Toggle that digit as a note in the selected empty cell without changing input mode</td>
                    </tr>
                    <tr>
                        <th scope="row">
                            <span className="key-cap">Space</span> or <span className="key-cap">N</span>
                        </th>
                        <td>Switch between digit mode and notes mode (needs a selected cell)</td>
                    </tr>
                    <tr>
                        <th scope="row">
                            <span className="key-cap">A</span>
                        </th>
                        <td>Show or hide all candidates (not available in Hardcore, where the button is hidden)</td>
                    </tr>
                    <tr>
                        <th scope="row">
                            <span className="key-cap">Ctrl</span> / <span className="key-cap">⌘</span> + <span className="key-cap">Z</span>
                        </th>
                        <td>Undo the last move (not available in challenge runs)</td>
                    </tr>
                    <tr>
                        <th scope="row">
                            <span className="key-cap">Ctrl</span> / <span className="key-cap">⌘</span> +{' '}
                            <span className="key-cap">Shift</span> + <span className="key-cap">Z</span>
                        </th>
                        <td>Redo (not available in challenge runs)</td>
                    </tr>
                    <tr>
                        <th scope="row">
                            <span className="key-cap">Esc</span>
                        </th>
                        <td>
                            Ask to stop the current run (confirming discards its progress); while a hint is open, close the hint instead
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        <h2>iPhone and iPad with a hardware keyboard</h2>
        <p>On an iPad, or an iPhone with a keyboard attached, the game screen listens for a shorter set of keys.</p>
        <div className="data-table__scroll">
            <table className="data-table">
                <caption className="data-table__caption">Shortcuts in the iPhone and iPad app.</caption>
                <thead>
                    <tr>
                        <th scope="col">Key</th>
                        <th scope="col">Action</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <th scope="row">
                            <span className="key-cap">↑</span> <span className="key-cap">↓</span> <span className="key-cap">←</span>{' '}
                            <span className="key-cap">→</span>
                        </th>
                        <td>Move the selected cell; the selection wraps around to the opposite edge</td>
                    </tr>
                    <tr>
                        <th scope="row">
                            <span className="key-cap">1</span> to <span className="key-cap">9</span>
                        </th>
                        <td>Enter the digit in the selected cell, or toggle it as a note when notes mode is on</td>
                    </tr>
                    <tr>
                        <th scope="row">
                            <span className="key-cap">Space</span>
                        </th>
                        <td>Switch between digit mode and notes mode (needs a selected cell)</td>
                    </tr>
                    <tr>
                        <th scope="row">
                            <span className="key-cap">Esc</span>
                        </th>
                        <td>
                            Ask to stop the current run (confirming discards its progress); while a hint is open, close the hint instead
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p>
            Undo, redo, hints and the candidates toggle remain on-screen buttons in the app. This page does not cover hardware keyboards on
            Android.
        </p>
        <h2>On the practice boards on this site</h2>
        <p>
            The live boards on the <Link href={techniquesPageMetadata.path}>technique pages</Link> and the difficulty pages use a smaller
            set: the arrow keys move the selection, <span className="key-cap">1</span> to <span className="key-cap">9</span> enter a digit
            or a note, and <span className="key-cap">N</span> switches between them. The board is a labelled grid with a single tab stop,
            which also helps with <Link href={accessibleSudokuPageMetadata.path}>accessibility</Link>. For tactics to use the keyboard on,
            see the <Link href={sudokuTipsPageMetadata.path}>sudoku tips</Link>.
        </p>
        <OpenInApp />
        <FaqPage heading="Keyboard shortcuts FAQ" entries={FAQ_ENTRIES} />
    </main>
);

export default SudokuKeyboardShortcutsPage;

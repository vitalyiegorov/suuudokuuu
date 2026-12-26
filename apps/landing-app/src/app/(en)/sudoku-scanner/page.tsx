import Link from 'next/link';

import { SITE_NAME } from '../../../@generic/constant/site-name.constant.ts';
import { sudokuDifficultiesPageMetadata } from '../../../difficulty/metadata/sudoku-difficulties-page.metadata.ts';
import { homePageMetadata } from '../../../home/metadata/home-page.metadata.ts';
import { DEFAULT_LOCALE } from '../../../i18n/constant/default-locale.constant.ts';
import { StoreBadges } from '../../../product/component/store-badges.component.tsx';
import { StoreBadgeCampaignEnum } from '../../../product/enum/store-badge-campaign.enum.ts';
import { privacyPolicyPageMetadata } from '../../../product/metadata/privacy-policy-page.metadata.ts';
import { sudokuScannerPageMetadata } from '../../../product/metadata/sudoku-scanner-page.metadata.ts';
import { sudokuDifficultyRatingPageMetadata } from '../../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts';
import { ArticleSchema } from '../../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../../seo/component/faq-page.component.tsx';
import { HowTo } from '../../../seo/component/how-to.component.tsx';
import { PageHeader } from '../../../seo/component/page-header.component.tsx';
import { buildLocaleUrl } from '../../../seo/util/build-locale-url.util.ts';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';
import { solverPageMetadata } from '../../../solver/metadata/solver-page.metadata.ts';
import { TechniqueSummary } from '../../../technique/component/technique-summary.component.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuScannerPageMetadata);

const BREADCRUMBS = [{ label: 'Home', path: homePageMetadata.path }, { label: 'Sudoku scanner' }];

const HOW_TO_STEPS = [
    {
        name: 'Open the import screen',
        text: 'On the Home screen of the app, tap Import a puzzle. In a browser, use the import link at the end of this page.'
    },
    {
        name: 'Bring the puzzle in',
        text: 'Tap Scan a puzzle to photograph a newspaper, a book or another screen, or choose Photos for a picture you already have. Paste and Type it in are there for puzzles you have as text.'
    },
    {
        name: 'Check the board',
        text: 'The recognized grid appears with any doubtful digits outlined in dots. Tap a cell to correct it, and the status line under the board updates as you go.'
    },
    {
        name: 'Play',
        text: 'When the status line says Ready to play, with the difficulty, press Play. Handwritten entries that fit the solution are already on the board.'
    }
];

const FAQ_ENTRIES = [
    {
        question: 'Can I scan a sudoku from a newspaper or book?',
        answer: 'Yes. Photograph the puzzle with the scanner or pick a photo you took earlier. Printed digits become the clues, and anything you wrote in becomes your progress.'
    },
    { question: 'Is my photo uploaded?', answer: <>No. Recognition runs on your device, and {SITE_NAME} has no account system.</> },
    {
        question: 'Can I continue a sudoku I started on paper?',
        answer: 'Yes. Your handwritten digits are kept as your progress when they agree with the solution. Any that don’t are shown in red on the review board and cleared when you press Play.'
    },
    {
        question: 'How do I check that a sudoku has only one solution?',
        answer: 'Import it. The review board solves the puzzle before you play and says Ready to play with its difficulty tier when it has exactly one solution, or says what is wrong: a conflict, no solution, or more than one solution.'
    },
    {
        question: 'Can I import a screenshot from another sudoku app?',
        answer: 'Yes. Pick it from your photos, or in the web app paste the image straight from the clipboard. A link from another site works too when the puzzle digits are part of its address.'
    },
    {
        question: 'Does the scanner read pencil marks?',
        answer: 'No. Small candidate notes are ignored, and a cell that holds only notes is read as empty.'
    },
    { question: 'Does it work with killer, jigsaw or other variants?', answer: 'No. The scanner reads classic 9×9 sudoku only.' }
];

const SudokuScannerPage = () => (
    <main>
        <ArticleSchema metadata={sudokuScannerPageMetadata} />
        <PageHeader metadata={sudokuScannerPageMetadata} breadcrumbs={BREADCRUMBS} />
        <p>
            A sudoku scanner reads a puzzle from a picture and turns it into a grid you can play. In {SITE_NAME} you can photograph a
            newspaper or puzzle book, pick a screenshot from your photos, or paste the puzzle as text, then check the board and carry on
            where you left off. The picture is read on your device, and there is no account to create.
        </p>
        <TechniqueSummary>
            <ul>
                <li>Four ways in: scan with the camera, pick a photo, paste, or type the digits yourself.</li>
                <li>Recognition runs on your device, so the photo is never uploaded.</li>
                <li>Printed digits become the clues and your handwritten digits become your progress.</li>
                <li>A review board marks doubtful digits and checks that the puzzle has exactly one solution before you play.</li>
            </ul>
        </TechniqueSummary>
        <h2>How to scan a sudoku</h2>
        <HowTo name="How to import a sudoku from a photo" steps={HOW_TO_STEPS} />
        <h2>Four ways to bring a puzzle in</h2>
        <ul>
            <li>
                <strong>Scan.</strong> In the iOS and Android apps the camera opens a document scanner, so you can frame the puzzle and crop
                it before it is read.
            </li>
            <li>
                <strong>Photos.</strong> Pick a picture you already took of a printed page, or a screenshot from another sudoku app. This
                works in the web app too.
            </li>
            <li>
                <strong>Paste.</strong> Paste the 81 digits in a row, a grid copied as text with dots or zeros for the blanks, or a link
                from another sudoku site that carries the puzzle in its address. In the web app you can also paste an image straight from
                the clipboard.
            </li>
            <li>
                <strong>Type it in.</strong> Tap a cell and enter its digit. On a computer keyboard the arrow keys move between cells and
                the number keys fill them.
            </li>
        </ul>
        <h2>Continue a puzzle you started on paper</h2>
        <p>
            If you have already filled in some cells by hand, the scanner separates your handwriting from the printed clues by the shade and
            color of the ink. Printed digits become the givens and handwritten ones become your entries. Once the puzzle is checked, entries
            that agree with the solution are kept and the ones that don’t are dropped, so a mistake on paper does not follow you into the
            game. Before you play, the status line says how many of your digits Play keeps, and any wrong ones are shown in red.
        </p>
        <p>
            Handwriting in a pen that looks just like the print can be read as a clue, and the other way round. Tap the digit and switch it
            between Given and Filled in. If the paper puzzle is already finished, you start again from the printed clues.
        </p>
        <p>Small pencil marks, the candidates written in the corner of a cell, are ignored, so a cell full of notes is read as empty.</p>
        <h2>What the review board checks</h2>
        <p>Before you play, the app solves the puzzle itself and the status line under the board reports what it found:</p>
        <ul>
            <li>
                Ready to play, together with the difficulty tier, when the puzzle has exactly one solution. The{' '}
                <Link href={sudokuDifficultiesPageMetadata.path}>difficulty levels</Link> page describes each tier, and the{' '}
                <Link href={sudokuDifficultyRatingPageMetadata.path}>sudoku difficulty rating guide</Link> explains the SE scale.
            </li>
            <li>A conflict, named in plain words, such as two 5s in row 3, with the clashing cells highlighted.</li>
            <li>More than one solution, which usually means a clue was missed, or no solution, which usually means a digit was misread.</li>
        </ul>
        <p>
            Play stays off until the puzzle has exactly one solution. If you would rather read the solution than play it, paste the same
            puzzle into the <Link href={solverPageMetadata.path}>step-by-step sudoku solver</Link>, which names the technique behind every
            move.
        </p>
        <h2>Getting a good scan</h2>
        <ul>
            <li>Only classic 9×9 sudoku with the usual 3×3 boxes is supported.</li>
            <li>A closer, straighter photo reads better. Fill the frame with the grid and hold the phone square to the page.</li>
            <li>
                A board partly cut off at one edge of the picture, such as a screenshot that scrolled past the last row, can often still be
                found.
            </li>
            <li>Recognition is not perfect, which is why the review step exists. Look over the marked digits before you press Play.</li>
        </ul>
        <h2>Your photos stay on your device</h2>
        <p>
            The picture is read by a small digit-recognition model that ships with the game, on your phone or in your browser. It is not
            uploaded anywhere, you do not sign in, and the game has no ads and no analytics. The details are in the{' '}
            <Link href={privacyPolicyPageMetadata.path}>privacy policy</Link>.
        </p>
        <h2>On the web and in the apps</h2>
        <p>
            The web app imports from photos, from pasted images and from text. The camera scanner with page framing is a feature of the iOS
            and Android apps.
        </p>
        <a className="hero__cta" href={buildLocaleUrl(DEFAULT_LOCALE, '/import')}>
            Import a puzzle in your browser
        </a>
        <StoreBadges campaign={StoreBadgeCampaignEnum.CONTENT} />
        <FaqPage heading="Sudoku scanner FAQ" entries={FAQ_ENTRIES} />
    </main>
);

export default SudokuScannerPage;

import Link from 'next/link';

import { homePageMetadata } from '../../../home/metadata/home-page.metadata.ts';
import { sudokuTipsPageMetadata } from '../../../lesson/metadata/sudoku-tips-page.metadata.ts';
import { PrintableDownloadCard } from '../../../printable/component/printable-download-card.component.tsx';
import { PRINTABLE_BLANK_GRID_PAGE_COUNT } from '../../../printable/constant/printable-blank-grid-page-count.constant.ts';
import { blankSudokuGridPageMetadata } from '../../../printable/metadata/blank-sudoku-grid-page.metadata.ts';
import { largePrintSudokuPageMetadata } from '../../../printable/metadata/large-print-sudoku-page.metadata.ts';
import { printableSudokuPageMetadata } from '../../../printable/metadata/printable-sudoku-page.metadata.ts';
import { ArticleSchema } from '../../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../../seo/component/page-header.component.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';
import { solverPageMetadata } from '../../../solver/metadata/solver-page.metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(blankSudokuGridPageMetadata);

const BREADCRUMBS = [
    { label: 'Home', path: homePageMetadata.path },
    { label: 'Printable sudoku', path: printableSudokuPageMetadata.path },
    { label: 'Blank sudoku grid' }
];

const FAQ_ENTRIES = [
    {
        question: 'Is the blank sudoku grid free to print?',
        answer: 'Yes. The PDF is free, needs no sign-up, and you can print, copy and hand it out as often as you like, including in a classroom.'
    },
    {
        question: 'What paper size is it?',
        answer: 'US Letter. Print at 100% scale to keep the grid square; “fit to page” can distort it on some printers.'
    },
    {
        question: 'How many grids are included?',
        answer: 'One full-page grid and a page of four smaller practice grids, after a one-page cover.'
    }
];

const BlankSudokuGridPage = () => (
    <main>
        <ArticleSchema metadata={blankSudokuGridPageMetadata} />
        <PageHeader metadata={blankSudokuGridPageMetadata} breadcrumbs={BREADCRUMBS} />
        <p>
            A blank sudoku grid is a 9×9 square split into nine 3×3 boxes with no digits in it. This free PDF gives you a full-page grid for
            copying out a puzzle and a second page of four smaller grids for quick practice. It needs nothing but a printer.
        </p>
        <PrintableDownloadCard fileName="blank-grid.pdf" title="Blank Sudoku Grid">
            <li>{PRINTABLE_BLANK_GRID_PAGE_COUNT} pages</li>
            <li>One full-page grid and four practice grids</li>
        </PrintableDownloadCard>
        <h2>What is in the PDF</h2>
        <p>
            The first page is a cover. The next page holds one large grid that fills the sheet, which suits copying a puzzle out of a book,
            a newspaper or a screenshot and solving it with a pencil. The last page holds four smaller grids, so a single sheet covers a
            handful of quick puzzles or lets you try the same position several ways.
        </p>
        <h2>What a blank grid is good for</h2>
        <ul>
            <li>Transcribing a puzzle you found somewhere without a printer-friendly version.</li>
            <li>Teachers building their own worksheets, or students drawing a puzzle for a friend to solve.</li>
            <li>
                Practising pencil marks: write every candidate on paper, then compare with the step-by-step{' '}
                <Link href={solverPageMetadata.path}>sudoku solver</Link> to see which technique fires.
            </li>
            <li>
                Working through the habits on the <Link href={sudokuTipsPageMetadata.path}>sudoku tips</Link> page on paper before trying
                them on a screen.
            </li>
        </ul>
        <h2>Printing tips</h2>
        <p>
            Print at 100% scale rather than “fit to page”, and single-sided if you plan to write on both. The lines are vector graphics, so
            the grid stays sharp at any size. If you would rather have puzzles already filled in, the{' '}
            <Link href={printableSudokuPageMetadata.path}>printable sudoku hub</Link> has a booklet for every difficulty, and the{' '}
            <Link href={largePrintSudokuPageMetadata.path}>large-print booklet</Link> uses bigger grids for easier reading.
        </p>
        <FaqPage heading="Blank sudoku grid FAQ" entries={FAQ_ENTRIES} />
    </main>
);

export default BlankSudokuGridPage;

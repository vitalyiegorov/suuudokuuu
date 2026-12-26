import Link from 'next/link';

import { SITE_NAME } from '../../../@generic/constant/site-name.constant.ts';
import { SITE_PLAY_URL } from '../../../@generic/constant/site-play-url.constant.ts';
import { easySudokuPageMetadata } from '../../../difficulty/metadata/easy-sudoku-page.metadata.ts';
import { newbieSudokuPageMetadata } from '../../../difficulty/metadata/newbie-sudoku-page.metadata.ts';
import { homePageMetadata } from '../../../home/metadata/home-page.metadata.ts';
import { PrintableDownloadCard } from '../../../printable/component/printable-download-card.component.tsx';
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from '../../../printable/constant/printable-booklet-puzzles-per-page.constant.ts';
import { PRINTABLE_LARGE_PRINT_PAGE_COUNT } from '../../../printable/constant/printable-large-print-page-count.constant.ts';
import { PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE } from '../../../printable/constant/printable-large-print-puzzles-per-page.constant.ts';
import { PRINTABLE_LARGE_PRINT_SIZE } from '../../../printable/constant/printable-large-print-size.constant.ts';
import { largePrintSudokuPageMetadata } from '../../../printable/metadata/large-print-sudoku-page.metadata.ts';
import { printableEasySudokuPageMetadata } from '../../../printable/metadata/printable-easy-sudoku-page.metadata.ts';
import { printableNewbieSudokuPageMetadata } from '../../../printable/metadata/printable-newbie-sudoku-page.metadata.ts';
import { printableSudokuPageMetadata } from '../../../printable/metadata/printable-sudoku-page.metadata.ts';
import { accessibleSudokuPageMetadata } from '../../../product/metadata/accessible-sudoku-page.metadata.ts';
import { sudokuForSeniorsPageMetadata } from '../../../product/metadata/sudoku-for-seniors-page.metadata.ts';
import { ArticleSchema } from '../../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../../seo/component/page-header.component.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(largePrintSudokuPageMetadata);

const BREADCRUMBS = [{ label: 'Home', path: homePageMetadata.path }, { label: 'Large print sudoku' }];

const FAQ_ENTRIES = [
    {
        question: 'How much bigger is the large-print booklet than the regular one?',
        answer: (
            <>
                It prints {PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE} puzzles per US Letter page instead of{' '}
                {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE}, so each grid and its digits take up roughly twice the space on the page.
            </>
        )
    },
    {
        question: 'Are the solutions included?',
        answer: 'Yes. The large-print PDF carries full solved grids on its last pages, at the same larger layout as the puzzles.'
    },
    {
        question: 'Is there a way to get bigger digits without printing anything?',
        answer: 'Yes. This site’s header has an A / A+ / A++ text-size control that enlarges every page, boards included, and the app’s Number size setting can set the on-screen board to its Large digit size.'
    },
    {
        question: 'Can I use these PDFs in a classroom or care home?',
        answer: 'Yes. There is no restriction here on printing or handing out the PDFs to a group.'
    }
];

const LargePrintSudokuPage = () => (
    <main>
        <ArticleSchema metadata={largePrintSudokuPageMetadata} />
        <PageHeader metadata={largePrintSudokuPageMetadata} breadcrumbs={BREADCRUMBS} />
        <p>
            Large print sudoku, here, is a free PDF booklet that prints just {PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE} puzzles to a US Letter
            page instead of the usual {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE}, so every grid line and every digit comes out noticeably bigger.
            It sits alongside an on-screen alternative — an adjustable text-size control and the app’s Number size setting — for anyone who
            would rather read a bigger board than print one.
        </p>
        <PrintableDownloadCard fileName="large-print.pdf" title="Large Print Sudoku">
            <li>{PRINTABLE_LARGE_PRINT_SIZE} puzzles</li>
            <li>{PRINTABLE_LARGE_PRINT_PAGE_COUNT} pages</li>
            <li>Solutions included on the last pages</li>
        </PrintableDownloadCard>
        <h2>Who reaches for large print</h2>
        <p>
            A bigger grid helps whenever the standard print looks cramped: low-vision solvers, anyone reading without their glasses close
            by, a caregiver setting up an activity for someone else, or a teacher printing a worksheet meant to be read from across a table
            rather than held a few inches from the eyes. The puzzles themselves are not simplified — they are the same gentle{' '}
            <Link href={easySudokuPageMetadata.path}>Easy-tier</Link>
            logic as the <Link href={printableEasySudokuPageMetadata.path}>standard Easy booklet</Link>, so the only thing that changes is
            how much space each digit gets on the page.
        </p>
        <h2>What is inside the booklet</h2>
        <p>
            The PDF opens with a cover page stating the puzzle and page counts, then {PRINTABLE_LARGE_PRINT_SIZE} puzzles print{' '}
            {PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE} to a page, drawn from the same Easy-tier logic as our standard booklets so the solving
            level stays gentle while the print size grows. Full solved grids follow on the last pages at the same larger layout, so checking
            an answer never means switching to smaller print. Every line and digit is vector graphics on a standard PDF font, so it stays
            crisp at any size a printer supports — nothing is a scanned or rasterized image that blurs when enlarged.
        </p>
        <h2>Progress with the per-tier booklets</h2>
        <p>
            Once a large-print puzzle feels comfortable, try the <Link href={printableNewbieSudokuPageMetadata.path}>Newbie booklet</Link>{' '}
            or the <Link href={newbieSudokuPageMetadata.path}>Newbie tier</Link> on screen. The{' '}
            <Link href={printableSudokuPageMetadata.path}>printable sudoku hub</Link> has a full booklet for every difficulty from Newbie
            through Infinity, each printing {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} puzzles per page with solutions included. Working through
            the tiers in order is the same progression the site’s digital difficulty ladder uses, just on paper.
        </p>
        <h2>Printing tips</h2>
        <p>
            Print at 100% scale rather than “fit to page”, which can shrink or distort the grid on some printers, and print single-sided if
            you want the solutions on separate sheets from the puzzles. A laser printer or a fresh inkjet cartridge keeps the thin grid
            lines crisp; a low-ink page can blur the box borders that separate one 3×3 block from the next. If a printer’s default margins
            crop part of the page, check the print dialog for an “actual size” or “no scaling” option before shrinking the whole document to
            fit — that keeps the digits at their intended size instead of scaling everything down together.
        </p>
        <h2>The on-screen alternative</h2>
        <p>
            Paper is not the only way to get bigger digits. The <Link href={sudokuForSeniorsPageMetadata.path}>sudoku for seniors</Link>{' '}
            page covers both on-screen options in full: the site’s own header text-size control, which scales every page here including the
            puzzle boards, and the app’s own settings for the largest digit size, a high-contrast theme, spacious cells, no timer and calmer
            motion. The <Link href={accessibleSudokuPageMetadata.path}>accessible sudoku</Link> page lists every one.
        </p>
        <h2>Classroom and care-home reuse</h2>
        <p>
            This site places no restriction on printing or redistributing the PDFs — including handing large-print copies out in a
            classroom, a care home activity session or a worksheet packet.
        </p>
        <a className="hero__cta" href={SITE_PLAY_URL}>
            Prefer a screen? Play {SITE_NAME} now
        </a>
        <FaqPage heading="Large Print Sudoku FAQ" entries={FAQ_ENTRIES} />
    </main>
);

export default LargePrintSudokuPage;

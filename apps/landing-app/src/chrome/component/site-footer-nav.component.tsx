import { Trans, useLingui } from '@lingui/react/macro';

import { SITE_LINKS } from '../../@generic/constant/site-links.constant.ts';
import { SITE_NAME } from '../../@generic/constant/site-name.constant.ts';
import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';
import { SITE_PLAY_URL } from '../../@generic/constant/site-play-url.constant.ts';
import { dailySudokuPageMetadata } from '../../daily/metadata/daily-sudoku-page.metadata.ts';
import { sudokuDifficultiesPageMetadata } from '../../difficulty/metadata/sudoku-difficulties-page.metadata.ts';
import { glossaryPageMetadata } from '../../lesson/metadata/glossary-page.metadata.ts';
import { howToPlayPageMetadata } from '../../lesson/metadata/how-to-play-page.metadata.ts';
import { learnSudokuPageMetadata } from '../../lesson/metadata/learn-sudoku-page.metadata.ts';
import { sudokuTipsPageMetadata } from '../../lesson/metadata/sudoku-tips-page.metadata.ts';
import { largePrintSudokuPageMetadata } from '../../printable/metadata/large-print-sudoku-page.metadata.ts';
import { printableSudokuPageMetadata } from '../../printable/metadata/printable-sudoku-page.metadata.ts';
import { aboutPageMetadata } from '../../product/metadata/about-page.metadata.ts';
import { sudokuForSeniorsPageMetadata } from '../../product/metadata/sudoku-for-seniors-page.metadata.ts';
import { termsOfUsePageMetadata } from '../../product/metadata/terms-of-use-page.metadata.ts';
import { whySuuudokuuuPageMetadata } from '../../product/metadata/why-suuudokuuu-page.metadata.ts';
import { sudokuCluesVsDifficultyPageMetadata } from '../../rating/metadata/sudoku-clues-vs-difficulty-page.metadata.ts';
import { sudokuDifficultyRatingPageMetadata } from '../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts';
import { solverPageMetadata } from '../../solver/metadata/solver-page.metadata.ts';
import { techniquesPageMetadata } from '../../technique/metadata/techniques-page.metadata.ts';

import { SiteFooterGroup } from './site-footer-group.component.tsx';
import { SiteFooterLink } from './site-footer-link.component.tsx';

const SITE_PRIVACY_URL = `${SITE_ORIGIN}/privacy-policy`;

export const SiteFooterNav = () => {
    const { t } = useLingui();

    return (
        <nav aria-label={t`Footer`} className="site-footer__nav">
            <SiteFooterGroup title={t`Learn`}>
                <SiteFooterLink page={learnSudokuPageMetadata}>
                    <Trans>Learn sudoku</Trans>
                </SiteFooterLink>
                <SiteFooterLink page={howToPlayPageMetadata}>
                    <Trans>How to play</Trans>
                </SiteFooterLink>
                <SiteFooterLink page={sudokuTipsPageMetadata}>
                    <Trans>Sudoku tips</Trans>
                </SiteFooterLink>
                <SiteFooterLink page={techniquesPageMetadata}>
                    <Trans>Sudoku techniques</Trans>
                </SiteFooterLink>
                <SiteFooterLink page={glossaryPageMetadata}>
                    <Trans>Sudoku glossary</Trans>
                </SiteFooterLink>
                <SiteFooterLink page={sudokuDifficultyRatingPageMetadata}>
                    <Trans>Difficulty rating</Trans>
                </SiteFooterLink>
                <SiteFooterLink page={sudokuCluesVsDifficultyPageMetadata}>
                    <Trans>Clues versus difficulty</Trans>
                </SiteFooterLink>
            </SiteFooterGroup>
            <SiteFooterGroup title={t`Play`}>
                <SiteFooterLink page={dailySudokuPageMetadata}>
                    <Trans>Daily sudoku</Trans>
                </SiteFooterLink>
                <SiteFooterLink page={sudokuDifficultiesPageMetadata}>
                    <Trans>Difficulty levels</Trans>
                </SiteFooterLink>
                <SiteFooterLink page={solverPageMetadata}>
                    <Trans>Sudoku solver</Trans>
                </SiteFooterLink>
                <a href={SITE_PLAY_URL}>
                    <Trans>Play {SITE_NAME}</Trans>
                </a>
            </SiteFooterGroup>
            <SiteFooterGroup title={t`Print`}>
                <SiteFooterLink page={printableSudokuPageMetadata}>
                    <Trans>Printable sudoku</Trans>
                </SiteFooterLink>
                <SiteFooterLink page={largePrintSudokuPageMetadata}>
                    <Trans>Large print sudoku</Trans>
                </SiteFooterLink>
                <SiteFooterLink page={sudokuForSeniorsPageMetadata}>
                    <Trans>Sudoku for seniors</Trans>
                </SiteFooterLink>
            </SiteFooterGroup>
            <SiteFooterGroup title={t`Project`}>
                <SiteFooterLink page={whySuuudokuuuPageMetadata}>
                    <Trans>Why {SITE_NAME}</Trans>
                </SiteFooterLink>
                <SiteFooterLink page={aboutPageMetadata}>
                    <Trans>About</Trans>
                </SiteFooterLink>
                <a href={SITE_LINKS.GITHUB}>
                    <Trans>Source on GitHub</Trans>
                </a>
                <a href={SITE_PRIVACY_URL}>
                    <Trans>Privacy policy</Trans>
                </a>
                <SiteFooterLink page={termsOfUsePageMetadata}>
                    <Trans>Terms of use</Trans>
                </SiteFooterLink>
            </SiteFooterGroup>
        </nav>
    );
};

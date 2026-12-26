import { Trans, useLingui } from '@lingui/react/macro';

import { aboutPageMetadata } from '../../../app/(en)/about/metadata.ts';
import { dailySudokuPageMetadata } from '../../../app/(en)/daily-sudoku/metadata.ts';
import { glossaryPageMetadata } from '../../../app/(en)/glossary/metadata.ts';
import { sudokuCluesVsDifficultyPageMetadata } from '../../../app/(en)/guides/sudoku-clues-vs-difficulty/metadata.ts';
import { sudokuDifficultyRatingPageMetadata } from '../../../app/(en)/guides/sudoku-difficulty-rating/metadata.ts';
import { howToPlayPageMetadata } from '../../../app/(en)/how-to-play/metadata.ts';
import { largePrintSudokuPageMetadata } from '../../../app/(en)/large-print-sudoku/metadata.ts';
import { learnSudokuPageMetadata } from '../../../app/(en)/learn-sudoku/metadata.ts';
import { printableSudokuPageMetadata } from '../../../app/(en)/printable/metadata.ts';
import { solverPageMetadata } from '../../../app/(en)/solver/metadata.ts';
import { sudokuForSeniorsPageMetadata } from '../../../app/(en)/sudoku-for-seniors/metadata.ts';
import { sudokuTipsPageMetadata } from '../../../app/(en)/sudoku-tips/metadata.ts';
import { sudokuDifficultiesPageMetadata } from '../../../app/(en)/sudoku/metadata.ts';
import { techniquesPageMetadata } from '../../../app/(en)/techniques/metadata.ts';
import { termsOfUsePageMetadata } from '../../../app/(en)/terms-of-use/metadata.ts';
import { whySuuudokuuuPageMetadata } from '../../../app/(en)/why-suuudokuuu/metadata.ts';
import { SITE_GITHUB_URL, SITE_NAME, SITE_PLAY_URL, SITE_PRIVACY_URL } from '../../../seo/constants/site.constant.ts';
import { SiteFooterGroup } from '../site-footer-group/site-footer-group.tsx';
import { SiteFooterLink } from '../site-footer-link/site-footer-link.tsx';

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
                <a href={SITE_GITHUB_URL}>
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

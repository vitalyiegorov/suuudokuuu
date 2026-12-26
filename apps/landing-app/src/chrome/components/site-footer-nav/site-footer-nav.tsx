import { Trans, useLingui } from '@lingui/react/macro';
import Link from 'next/link';

import { aboutPageMetadata } from '../../../app/(en)/about/metadata';
import { dailySudokuPageMetadata } from '../../../app/(en)/daily-sudoku/metadata';
import { largePrintSudokuPageMetadata } from '../../../app/(en)/large-print-sudoku/metadata';
import { printableSudokuPageMetadata } from '../../../app/(en)/printable/metadata';
import { solverPageMetadata } from '../../../app/(en)/solver/metadata';
import { sudokuForSeniorsPageMetadata } from '../../../app/(en)/sudoku-for-seniors/metadata';
import { sudokuDifficultiesPageMetadata } from '../../../app/(en)/sudoku/metadata';
import { termsOfUsePageMetadata } from '../../../app/(en)/terms-of-use/metadata';
import { whySuuudokuuuPageMetadata } from '../../../app/(en)/why-suuudokuuu/metadata';
import { SITE_GITHUB_URL, SITE_NAME, SITE_PLAY_URL, SITE_PRIVACY_URL } from '../../../seo/constants/site.constant';
import { buildLocalizedPagePath } from '../../../seo/utils/build-localized-page-path.util';
import { SiteFooterLearnGroup } from '../site-footer-learn-group/site-footer-learn-group';

export const SiteFooterNav = () => {
    const { t } = useLingui();

    return (
        <nav aria-label={t`Footer`} className="site-footer__nav">
            <SiteFooterLearnGroup />
            <div className="site-footer__group">
                <p className="site-footer__group-title">
                    <Trans>Play</Trans>
                </p>
                <Link prefetch={false} href={dailySudokuPageMetadata.path}>
                    <Trans>Daily sudoku</Trans>
                </Link>
                <Link prefetch={false} href={buildLocalizedPagePath(sudokuDifficultiesPageMetadata)}>
                    <Trans>Difficulty levels</Trans>
                </Link>
                <Link prefetch={false} href={solverPageMetadata.path}>
                    <Trans>Sudoku solver</Trans>
                </Link>
                <a href={SITE_PLAY_URL}>
                    <Trans>Play {SITE_NAME}</Trans>
                </a>
            </div>
            <div className="site-footer__group">
                <p className="site-footer__group-title">
                    <Trans>Print</Trans>
                </p>
                <Link prefetch={false} href={buildLocalizedPagePath(printableSudokuPageMetadata)}>
                    <Trans>Printable sudoku</Trans>
                </Link>
                <Link prefetch={false} href={largePrintSudokuPageMetadata.path}>
                    <Trans>Large print sudoku</Trans>
                </Link>
                <Link prefetch={false} href={sudokuForSeniorsPageMetadata.path}>
                    <Trans>Sudoku for seniors</Trans>
                </Link>
            </div>
            <div className="site-footer__group">
                <p className="site-footer__group-title">
                    <Trans>Project</Trans>
                </p>
                <Link prefetch={false} href={whySuuudokuuuPageMetadata.path}>
                    <Trans>Why {SITE_NAME}</Trans>
                </Link>
                <Link prefetch={false} href={aboutPageMetadata.path}>
                    <Trans>About</Trans>
                </Link>
                <a href={SITE_GITHUB_URL}>
                    <Trans>Source on GitHub</Trans>
                </a>
                <a href={SITE_PRIVACY_URL}>
                    <Trans>Privacy policy</Trans>
                </a>
                <Link prefetch={false} href={termsOfUsePageMetadata.path}>
                    <Trans>Terms of use</Trans>
                </Link>
            </div>
        </nav>
    );
};

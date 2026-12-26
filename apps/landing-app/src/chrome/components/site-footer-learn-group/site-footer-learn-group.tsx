import { Trans } from '@lingui/react/macro';
import Link from 'next/link';

import { glossaryPageMetadata } from '../../../app/(en)/glossary/metadata';
import { sudokuCluesVsDifficultyPageMetadata } from '../../../app/(en)/guides/sudoku-clues-vs-difficulty/metadata';
import { sudokuDifficultyRatingPageMetadata } from '../../../app/(en)/guides/sudoku-difficulty-rating/metadata';
import { howToPlayPageMetadata } from '../../../app/(en)/how-to-play/metadata';
import { learnSudokuPageMetadata } from '../../../app/(en)/learn-sudoku/metadata';
import { sudokuTipsPageMetadata } from '../../../app/(en)/sudoku-tips/metadata';
import { techniquesPageMetadata } from '../../../app/(en)/techniques/metadata';
import { buildLocalizedPagePath } from '../../../seo/utils/build-localized-page-path.util';

export const SiteFooterLearnGroup = () => (
    <div className="site-footer__group">
        <p className="site-footer__group-title">
            <Trans>Learn</Trans>
        </p>
        <Link prefetch={false} href={learnSudokuPageMetadata.path}>
            <Trans>Learn sudoku</Trans>
        </Link>
        <Link prefetch={false} href={buildLocalizedPagePath(howToPlayPageMetadata)}>
            <Trans>How to play</Trans>
        </Link>
        <Link prefetch={false} href={sudokuTipsPageMetadata.path}>
            <Trans>Sudoku tips</Trans>
        </Link>
        <Link prefetch={false} href={techniquesPageMetadata.path}>
            <Trans>Sudoku techniques</Trans>
        </Link>
        <Link prefetch={false} href={glossaryPageMetadata.path}>
            <Trans>Sudoku glossary</Trans>
        </Link>
        <Link prefetch={false} href={sudokuDifficultyRatingPageMetadata.path}>
            <Trans>Difficulty rating</Trans>
        </Link>
        <Link prefetch={false} href={sudokuCluesVsDifficultyPageMetadata.path}>
            <Trans>Clues versus difficulty</Trans>
        </Link>
    </div>
);

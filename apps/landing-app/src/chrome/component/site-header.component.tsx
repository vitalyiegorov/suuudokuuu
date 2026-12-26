import { Trans, useLingui } from '@lingui/react/macro';
import Link from 'next/link';

import { isDefined } from '@rnw-community/shared';

import { SITE_NAME } from '../../@generic/constant/site-name.constant.ts';
import { SITE_PLAY_URL } from '../../@generic/constant/site-play-url.constant.ts';
import { sudokuDifficultiesPageMetadata } from '../../difficulty/metadata/sudoku-difficulties-page.metadata.ts';
import { homePageMetadata } from '../../home/metadata/home-page.metadata.ts';
import { PAGE_METADATA_REGISTRY } from '../../indexing/constant/page-metadata-registry.constant.ts';
import { howToPlayPageMetadata } from '../../lesson/metadata/how-to-play-page.metadata.ts';
import { printableSudokuPageMetadata } from '../../printable/metadata/printable-sudoku-page.metadata.ts';
import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';
import { getPageLocales } from '../../seo/util/get-page-locales.util.ts';
import { solverPageMetadata } from '../../solver/metadata/solver-page.metadata.ts';
import { techniquesPageMetadata } from '../../technique/metadata/techniques-page.metadata.ts';
import { ComfortScaleStepEnum } from '../enum/comfort-scale-step.enum.ts';

import { ComfortControl } from './comfort-control.component.tsx';
import { LanguageSwitcher } from './language-switcher.component.tsx';

import type { LocaleType } from '../../i18n/type/locale.type.ts';
import type { PageMetadataInterface } from '../../seo/interface/page-metadata.interface.ts';
import type { TranslatedPageGroupInterface } from '../interface/translated-page-group.interface.ts';

const TRANSLATED_PAGES = PAGE_METADATA_REGISTRY.filter(({ translations }) => isDefined(translations));

const hasSameLocales = (firstPage: PageMetadataInterface, secondPage: PageMetadataInterface): boolean =>
    getPageLocales(firstPage).join(',') === getPageLocales(secondPage).join(',');

const TRANSLATED_PAGE_GROUPS: readonly TranslatedPageGroupInterface[] = TRANSLATED_PAGES.filter(
    (pageMetadata, index) => TRANSLATED_PAGES.findIndex(otherPage => hasSameLocales(otherPage, pageMetadata)) === index
).map(pageMetadata => ({
    locales: getPageLocales(pageMetadata),
    paths: TRANSLATED_PAGES.filter(otherPage => hasSameLocales(otherPage, pageMetadata)).map(({ path }) => path)
}));

interface Props {
    locale: LocaleType;
}

export const SiteHeader = ({ locale }: Props) => {
    const { t } = useLingui();
    const comfortStepLabels = {
        [ComfortScaleStepEnum.DEFAULT]: t`Default text size`,
        [ComfortScaleStepEnum.LARGE]: t`Large text size`,
        [ComfortScaleStepEnum.LARGEST]: t`Largest text size`
    };

    return (
        <header className="site-header">
            <Link className="site-header__brand" href={buildLocalizedPagePath(homePageMetadata)}>
                <img alt="" className="site-header__mark" height={32} src="/brand/icon-64.png" width={32} />
                {SITE_NAME}
            </Link>
            <div className="site-header__links">
                <nav aria-label={t`Primary`} className="site-header__nav">
                    <Link href={buildLocalizedPagePath(howToPlayPageMetadata)}>
                        <Trans>How to play</Trans>
                    </Link>
                    <Link href={buildLocalizedPagePath(techniquesPageMetadata)}>
                        <Trans>Techniques</Trans>
                    </Link>
                    <Link href={buildLocalizedPagePath(sudokuDifficultiesPageMetadata)}>
                        <Trans>Difficulty</Trans>
                    </Link>
                    <Link href={buildLocalizedPagePath(solverPageMetadata)}>
                        <Trans>Solver</Trans>
                    </Link>
                    <Link href={buildLocalizedPagePath(printableSudokuPageMetadata)}>
                        <Trans>Printable</Trans>
                    </Link>
                </nav>
                <LanguageSwitcher label={t`Language`} locale={locale} translatedPageGroups={TRANSLATED_PAGE_GROUPS} />
            </div>
            <div className="site-header__controls">
                <ComfortControl label={t`Text size`} stepLabels={comfortStepLabels} />
                <a className="site-header__play" href={SITE_PLAY_URL}>
                    <Trans>Play</Trans>
                </a>
            </div>
        </header>
    );
};

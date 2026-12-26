import Link from 'next/link';

import { SITE_AUTHOR_NAME } from '../../../@generic/constant/site-author-name.constant.ts';
import { SITE_LICENSE } from '../../../@generic/constant/site-license.constant.ts';
import { SITE_LINKS } from '../../../@generic/constant/site-links.constant.ts';
import { SITE_NAME } from '../../../@generic/constant/site-name.constant.ts';
import { homePageMetadata } from '../../../home/metadata/home-page.metadata.ts';
import { DEFAULT_LOCALE } from '../../../i18n/constant/default-locale.constant.ts';
import { aboutPageMetadata } from '../../../product/metadata/about-page.metadata.ts';
import { whySuuudokuuuPageMetadata } from '../../../product/metadata/why-suuudokuuu-page.metadata.ts';
import { sudokuDifficultyRatingPageMetadata } from '../../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts';
import { JsonLd } from '../../../seo/component/json-ld.component.tsx';
import { PageHeader } from '../../../seo/component/page-header.component.tsx';
import { AUTHOR_PERSON_SCHEMA } from '../../../seo/constant/author-person-schema.constant.ts';
import { SCHEMA_CONTEXT } from '../../../seo/constant/schema-context.constant.ts';
import { buildLocaleUrl } from '../../../seo/util/build-locale-url.util.ts';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';
import { techniquesPageMetadata } from '../../../technique/metadata/techniques-page.metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(aboutPageMetadata);

const ABOUT_PAGE_SCHEMA = {
    '@context': SCHEMA_CONTEXT,
    '@type': 'AboutPage',
    name: aboutPageMetadata.metaTitle,
    description: aboutPageMetadata.metaDescription,
    url: buildLocaleUrl(DEFAULT_LOCALE, aboutPageMetadata.path),
    mainEntity: AUTHOR_PERSON_SCHEMA
};

const BREADCRUMBS = [{ label: 'Home', path: homePageMetadata.path }, { label: 'About' }];

const AboutPage = () => (
    <main>
        <JsonLd data={ABOUT_PAGE_SCHEMA} />
        <PageHeader metadata={aboutPageMetadata} breadcrumbs={BREADCRUMBS} />
        <p>
            {SITE_NAME} is a free, ad-free Sudoku game for iOS, Android and the web, built and maintained by {SITE_AUTHOR_NAME}. This page
            says who is behind it, what is open for inspection and how to reach the author.
        </p>
        <h2>Who builds {SITE_NAME}</h2>
        <p>
            {SITE_AUTHOR_NAME} is the author and maintainer of the project. His public profile and the rest of his work are on{' '}
            <a href={SITE_LINKS.AUTHOR_PROFILE}>GitHub</a>. The guides and technique pages on this site are published under his name, and
            the numbers in them come from the same code the game runs, not from hand-written estimates.
        </p>
        <h2>Why the source is public</h2>
        <p>
            The whole project, including the puzzle generator, the solvers, the technique detector, the app and this website, lives in one
            public repository under the {SITE_LICENSE} license: <a href={SITE_LINKS.GITHUB}>{SITE_LINKS.GITHUB}</a>. The reasoning is on the{' '}
            <Link href={whySuuudokuuuPageMetadata.path}>why {SITE_NAME}</Link> page: when the code that picks your puzzle and explains your
            hint is public, you do not have to take claims about advertising, tracking or fairness on trust.
        </p>
        <h2>The rating engine</h2>
        <p>
            Every puzzle carries a Sudoku Explainer style difficulty rating on the 1.0 to 12.0 scale. The rating engine is its own package
            in the repository: it runs a full logical solve over the technique ladder, cheapest technique first, and reports the hardest
            technique the cheapest path needed. The same detector powers the in-game hints and the{' '}
            <Link href={techniquesPageMetadata.path}>technique guides</Link>. How the scale works, and what it does and does not measure, is
            written up in the <Link href={sudokuDifficultyRatingPageMetadata.path}>sudoku difficulty rating guide</Link>.
        </p>
        <h2>Contact</h2>
        <p>
            The same link sits in the app’s settings footer. Bug reports, feature requests, wrong technique explanations and corrections to
            a published number all go to the public <a href={`${SITE_LINKS.GITHUB}/issues`}>issue tracker</a>, where the next reader with
            the same question can find the answer. Pull requests are welcome in the same repository.
        </p>
    </main>
);

export default AboutPage;

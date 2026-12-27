import { homePageMetadata } from '../../home/metadata/home-page.metadata.ts';
import { ArticleSchema } from '../../seo/component/article-schema.component.tsx';
import { PageHeader } from '../../seo/component/page-header.component.tsx';
import { AUTHOR_PERSON_SCHEMA } from '../../seo/constant/author-person-schema.constant.ts';
import { techniquesPageMetadata } from '../metadata/techniques-page.metadata.ts';

import type { PageMetadataInterface } from '../../seo/interface/page-metadata.interface.ts';

interface Props {
    readonly metadata: PageMetadataInterface;
}

export const TechniquePageHeader = ({ metadata }: Props) => {
    const breadcrumbs = [
        { label: 'Home', path: homePageMetadata.path },
        { label: 'Sudoku techniques', path: techniquesPageMetadata.path },
        { label: metadata.title }
    ];

    return (
        <>
            <ArticleSchema author={AUTHOR_PERSON_SCHEMA} metadata={metadata} />
            <PageHeader metadata={metadata} breadcrumbs={breadcrumbs} />
        </>
    );
};

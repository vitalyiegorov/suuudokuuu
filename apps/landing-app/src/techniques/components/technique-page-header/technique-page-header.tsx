import { homePageMetadata } from '../../../app/(en)/metadata.ts';
import { techniquesPageMetadata } from '../../../app/(en)/techniques/metadata.ts';
import { ArticleSchema } from '../../../seo/components/article-schema/article-schema.tsx';
import { PageHeader } from '../../../seo/components/page-header/page-header.tsx';
import { AUTHOR_PERSON_SCHEMA } from '../../../seo/constants/schema.constant.ts';

import type { PageMetadataInterface } from '../../../seo/interfaces/page-metadata.interface.ts';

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

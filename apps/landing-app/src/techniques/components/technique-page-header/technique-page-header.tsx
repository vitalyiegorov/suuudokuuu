import { homePageMetadata } from '../../../app/(en)/metadata';
import { techniquesPageMetadata } from '../../../app/(en)/techniques/metadata';
import { ArticleSchema } from '../../../seo/components/article-schema/article-schema';
import { PageHeader } from '../../../seo/components/page-header/page-header';
import { AUTHOR_PERSON_SCHEMA } from '../../../seo/constants/schema.constant';

import type { PageMetadataInterface } from '../../../seo/interfaces/page-metadata.interface';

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

import { hardestSudokuPuzzlesPageMetadata } from '../../../app/(en)/hardest-sudoku-puzzles/metadata.ts';
import { homePageMetadata } from '../../../app/(en)/metadata.ts';
import { ArticleSchema } from '../../../seo/components/article-schema/article-schema.tsx';
import { PageHeader } from '../../../seo/components/page-header/page-header.tsx';

import type { PageMetadataInterface } from '../../../seo/interfaces/page-metadata.interface.ts';

interface Props {
    metadata: PageMetadataInterface;
}

export const FamousPuzzlePageHeader = ({ metadata }: Props) => {
    const breadcrumbs = [
        { label: 'Home', path: homePageMetadata.path },
        { label: 'Hardest sudoku puzzles', path: hardestSudokuPuzzlesPageMetadata.path },
        { label: metadata.title }
    ];

    return (
        <>
            <ArticleSchema metadata={metadata} />
            <PageHeader metadata={metadata} breadcrumbs={breadcrumbs} />
        </>
    );
};

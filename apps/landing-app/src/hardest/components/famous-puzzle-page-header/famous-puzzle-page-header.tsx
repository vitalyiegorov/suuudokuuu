import { hardestSudokuPuzzlesPageMetadata } from '../../../app/(en)/hardest-sudoku-puzzles/metadata';
import { homePageMetadata } from '../../../app/(en)/metadata';
import { ArticleSchema } from '../../../seo/components/article-schema/article-schema';
import { PageHeader } from '../../../seo/components/page-header/page-header';

import type { PageMetadataInterface } from '../../../seo/interfaces/page-metadata.interface';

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

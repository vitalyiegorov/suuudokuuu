import { homePageMetadata } from '../../home/metadata/home-page.metadata.ts';
import { ArticleSchema } from '../../seo/component/article-schema.component.tsx';
import { PageHeader } from '../../seo/component/page-header.component.tsx';
import { hardestSudokuPuzzlesPageMetadata } from '../metadata/hardest-sudoku-puzzles-page.metadata.ts';

import type { PageMetadataInterface } from '../../seo/interface/page-metadata.interface.ts';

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

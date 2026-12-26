import { msg } from '@lingui/core/macro';
import { Plural, useLingui } from '@lingui/react/macro';
import Link from 'next/link';

import { easySudokuPageMetadata } from '../../difficulty/metadata/easy-sudoku-page.metadata.ts';
import { hardSudokuPageMetadata } from '../../difficulty/metadata/hard-sudoku-page.metadata.ts';
import { hellSudokuPageMetadata } from '../../difficulty/metadata/hell-sudoku-page.metadata.ts';
import { infinitySudokuPageMetadata } from '../../difficulty/metadata/infinity-sudoku-page.metadata.ts';
import { mediumSudokuPageMetadata } from '../../difficulty/metadata/medium-sudoku-page.metadata.ts';
import { newbieSudokuPageMetadata } from '../../difficulty/metadata/newbie-sudoku-page.metadata.ts';
import { nightmareSudokuPageMetadata } from '../../difficulty/metadata/nightmare-sudoku-page.metadata.ts';
import { countClues } from '../../puzzle/util/count-clues.util.ts';
import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';
import { readAt } from '../util/read-at.util.ts';

const LEVELS = [
    { name: msg`Newbie`, page: newbieSudokuPageMetadata },
    { name: msg`Easy`, page: easySudokuPageMetadata },
    { name: msg`Medium`, page: mediumSudokuPageMetadata },
    { name: msg`Hard`, page: hardSudokuPageMetadata },
    { name: msg`Nightmare`, page: nightmareSudokuPageMetadata },
    { name: msg`Hell`, page: hellSudokuPageMetadata },
    { name: msg`Infinity`, page: infinitySudokuPageMetadata }
];

interface Props {
    readonly levels: readonly string[];
}

export const StoryLevels = ({ levels }: Props) => {
    const { i18n } = useLingui();

    return (
        <ol className="story__levels">
            {LEVELS.map(({ name, page }, index) => (
                <li data-story-level={index} key={page.path}>
                    <Link href={buildLocalizedPagePath(page)}>
                        <span>{i18n._(name)}</span>
                        <small>
                            <Plural one="# clue" other="# clues" value={countClues(readAt(levels, index))} />
                        </small>
                    </Link>
                </li>
            ))}
        </ol>
    );
};

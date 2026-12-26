import { msg } from '@lingui/core/macro';
import { Plural, useLingui } from '@lingui/react/macro';
import Link from 'next/link';

import { easySudokuPageMetadata } from '../../../app/(en)/sudoku/easy/metadata';
import { hardSudokuPageMetadata } from '../../../app/(en)/sudoku/hard/metadata';
import { hellSudokuPageMetadata } from '../../../app/(en)/sudoku/hell/metadata';
import { infinitySudokuPageMetadata } from '../../../app/(en)/sudoku/infinity/metadata';
import { mediumSudokuPageMetadata } from '../../../app/(en)/sudoku/medium/metadata';
import { newbieSudokuPageMetadata } from '../../../app/(en)/sudoku/newbie/metadata';
import { nightmareSudokuPageMetadata } from '../../../app/(en)/sudoku/nightmare/metadata';
import { countClues } from '../../../puzzle/utils/count-clues.util';
import { buildLocalizedPagePath } from '../../../seo/utils/build-localized-page-path.util';
import { readAt } from '../../utils/read-at.util';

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

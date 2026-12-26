import { msg } from '@lingui/core/macro';
import { Plural, useLingui } from '@lingui/react/macro';
import Link from 'next/link';

import { easySudokuPageMetadata } from '../../../app/(en)/sudoku/easy/metadata.ts';
import { hardSudokuPageMetadata } from '../../../app/(en)/sudoku/hard/metadata.ts';
import { hellSudokuPageMetadata } from '../../../app/(en)/sudoku/hell/metadata.ts';
import { infinitySudokuPageMetadata } from '../../../app/(en)/sudoku/infinity/metadata.ts';
import { mediumSudokuPageMetadata } from '../../../app/(en)/sudoku/medium/metadata.ts';
import { newbieSudokuPageMetadata } from '../../../app/(en)/sudoku/newbie/metadata.ts';
import { nightmareSudokuPageMetadata } from '../../../app/(en)/sudoku/nightmare/metadata.ts';
import { countClues } from '../../../puzzle/utils/count-clues.util.ts';
import { buildLocalizedPagePath } from '../../../seo/utils/build-localized-page-path.util.ts';
import { readAt } from '../../utils/read-at.util.ts';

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

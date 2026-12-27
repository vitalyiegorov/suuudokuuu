import { Trans, useLingui } from '@lingui/react/macro';
import Link from 'next/link';

import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';
import { xWingPageMetadata } from '../../technique/metadata/x-wing-page.metadata.ts';
import { StorySceneEnum } from '../enum/story-scene.enum.ts';

import { StoryHeadline } from './story-headline.component.tsx';
import { StoryScene } from './story-scene.component.tsx';

interface Props {
    readonly hintDigit: number;
}

export const StoryHint = ({ hintDigit }: Props) => {
    const { t } = useLingui();

    return (
        <StoryScene scene={StorySceneEnum.HINT}>
            <StoryHeadline text={t`Stuck? See why.`} />
            <ol className="story__steps">
                <li data-story-step="1">
                    <Trans>
                        Each small {hintDigit} marks a cell where an {hintDigit} could still go. Two rows have only two of them, in the same
                        columns.
                    </Trans>
                </li>
                <li data-story-step="2">
                    <Trans>
                        So those four corners hold both {hintDigit}s. That is an <span className="story__term">X-Wing</span>.
                    </Trans>
                </li>
                <li data-story-step="3">
                    <Trans>Every other {hintDigit} in those columns can go.</Trans>
                </li>
            </ol>
            <Link className="story__link" href={buildLocalizedPagePath(xWingPageMetadata)}>
                <Trans>How the X-Wing works</Trans>
            </Link>
        </StoryScene>
    );
};

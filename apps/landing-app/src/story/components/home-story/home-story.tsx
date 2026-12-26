import { Trans, useLingui } from '@lingui/react/macro';
import Link from 'next/link';

import { hiddenSinglePageMetadata } from '../../../app/(en)/techniques/hidden-single/metadata.ts';
import { StoreBadges } from '../../../chrome/components/store-badges/store-badges.tsx';
import { StoreBadgeCampaignEnum } from '../../../chrome/enums/store-badge-campaign.enum.ts';
import { SITE_PLAY_URL } from '../../../seo/constants/site.constant.ts';
import { buildLocalizedPagePath } from '../../../seo/utils/build-localized-page-path.util.ts';
import { StorySceneEnum } from '../../enums/story-scene.enum.ts';
import { buildStoryData } from '../../utils/build-story-data.util.ts';
import { StoryHeadline } from '../story-headline/story-headline.tsx';
import { StoryHint } from '../story-hint/story-hint.tsx';
import { StoryLevels } from '../story-levels/story-levels.tsx';
import { StoryScene } from '../story-scene/story-scene.tsx';
import { StoryShell } from '../story-shell/story-shell.tsx';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

export const HomeStory = ({ children }: Props) => {
    const { t } = useLingui();
    const data = buildStoryData();
    const { digit } = data.opening;

    return (
        <StoryShell data={data} label={t`What sudoku looks like here`} pauseLabel={t`Pause motion`} resumeLabel={t`Resume motion`}>
            <StoryScene scene={StorySceneEnum.FIELD}>
                {children}
                <a className="story__cta" href={SITE_PLAY_URL}>
                    <Trans>Play now</Trans>
                </a>
                <span aria-hidden className="story__cue" />
            </StoryScene>
            <StoryScene scene={StorySceneEnum.CUBE}>
                <StoryHeadline text={t`Nine by nine. One answer.`} />
                <p>
                    <Trans>Every slice of this cube is a solved sudoku. Every puzzle has exactly one solution.</Trans>
                </p>
                <p className="story__tip">
                    <Trans>Drag to spin</Trans>
                </p>
            </StoryScene>
            <StoryScene scene={StorySceneEnum.BOARD}>
                <StoryHeadline text={t`Nine digits. One rule.`} />
                <p>
                    <Trans>
                        Each row, column and box holds every digit exactly once. So the glowing {digit}s leave this box only one place for
                        its own.
                    </Trans>
                </p>
                <div className="story__move">
                    <button className="story__place" data-story-place="" type="button">
                        <Trans>Place the {digit}</Trans>
                    </button>
                    <Link className="story__link" href={buildLocalizedPagePath(hiddenSinglePageMetadata)}>
                        <Trans>That move is a Hidden Single</Trans>
                    </Link>
                </div>
            </StoryScene>
            <StoryHint hintDigit={data.hint.digit} />
            <StoryScene scene={StorySceneEnum.LEVELS}>
                <h2>
                    <Trans>Seven levels</Trans>
                </h2>
                <StoryLevels levels={data.levels} />
            </StoryScene>
            <StoryScene scene={StorySceneEnum.DUSK}>
                <StoryHeadline text={t`No ads. No account. No tracking.`} />
                <p>
                    <Trans>Free in your browser. Fully offline in the apps.</Trans>
                </p>
                <a className="story__cta" href={SITE_PLAY_URL}>
                    <Trans>Play now</Trans>
                </a>
                <StoreBadges campaign={StoreBadgeCampaignEnum.HOME} />
            </StoryScene>
            <a className="story__play" href={SITE_PLAY_URL}>
                <Trans>Play</Trans>
            </a>
        </StoryShell>
    );
};

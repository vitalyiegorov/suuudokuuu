import { StorySceneEnum } from '../../enums/story-scene.enum.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly scene: StorySceneEnum;
}

export const StoryScene = ({ children, scene }: Props) => {
    const isFirst = scene === StorySceneEnum.FIELD;
    const stillName = scene.toLowerCase();
    const decoding = isFirst ? 'sync' : 'async';
    const fetchPriority = isFirst ? 'high' : 'low';
    const loading = isFirst ? 'eager' : 'lazy';

    return (
        <div className="story__scene" data-story-scene={scene}>
            <picture className="story__still">
                <source media="(max-aspect-ratio: 95/100)" srcSet={`/story/${stillName}-tall.avif`} />
                <img alt="" decoding={decoding} fetchPriority={fetchPriority} loading={loading} src={`/story/${stillName}-wide.avif`} />
            </picture>
            <div className="story__words">{children}</div>
        </div>
    );
};

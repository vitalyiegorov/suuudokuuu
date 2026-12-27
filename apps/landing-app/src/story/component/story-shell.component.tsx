'use client';

import { useEffect, useRef, useState } from 'react';

import { isDefined } from '@rnw-community/shared';

import { StoryFollower } from '../class/story-follower.class.ts';
import { STORY_SCENES } from '../constant/story-scenes.constant.ts';
import { STORY_WINDOWS } from '../constant/story-windows.constant.ts';

import type { StoryDataInterface } from '../interface/story-data.interface.ts';
import type { CSSProperties, ReactNode } from 'react';

const LIVE_QUERY = '(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-height: 30rem)';

interface Props {
    readonly children: ReactNode;
    readonly data: StoryDataInterface;
    readonly label: string;
    readonly pauseLabel: string;
    readonly resumeLabel: string;
}

interface StoryStyle extends CSSProperties {
    readonly '--story-windows': number;
}

const storyStyle: StoryStyle = { '--story-windows': STORY_WINDOWS };

export const StoryShell = ({ children, data, label, pauseLabel, resumeLabel }: Props) => {
    const sectionRef = useRef<HTMLElement>(null);
    const frameRef = useRef<HTMLDivElement>(null);
    const pictureRef = useRef<HTMLDivElement>(null);
    const followerRef = useRef<StoryFollower | null>(null);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        const { current: section } = sectionRef;
        const { current: frame } = frameRef;
        const { current: picture } = pictureRef;
        const layout = window.matchMedia(LIVE_QUERY);

        const start = (): void => {
            followerRef.current?.dispose();
            followerRef.current =
                layout.matches && isDefined(section) && isDefined(frame) && isDefined(picture)
                    ? new StoryFollower({ section, frame, picture }, data)
                    : null;
            followerRef.current?.setPaused(section?.dataset['paused'] === 'true');
        };

        start();
        layout.addEventListener('change', start);

        return () => {
            layout.removeEventListener('change', start);
            followerRef.current?.dispose();
            followerRef.current = null;
        };
    }, [data]);

    const handleTogglePause = () => {
        followerRef.current?.setPaused(!isPaused);
        setIsPaused(!isPaused);
    };
    const pauseButtonLabel = isPaused ? resumeLabel : pauseLabel;
    const pauseIconPath = isPaused ? 'M8 5v14l11-7z' : 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z';

    return (
        <section aria-label={label} className="story" data-paused={isPaused} ref={sectionRef} style={storyStyle}>
            <div className="story__frame" ref={frameRef}>
                <div aria-hidden="true" className="story__canvas" ref={pictureRef} />
                <button aria-label={pauseButtonLabel} className="story__pause" onClick={handleTogglePause} type="button">
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d={pauseIconPath} />
                    </svg>
                </button>
                {children}
                <div aria-hidden="true" className="story__dots">
                    {STORY_SCENES.map(({ scene }) => (
                        <span data-dot={scene} key={scene} />
                    ))}
                </div>
            </div>
        </section>
    );
};

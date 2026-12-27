import { isDefined } from '@rnw-community/shared';

import { STORY_SCENES } from '../constant/story-scenes.constant.ts';
import { STORY_WINDOWS } from '../constant/story-windows.constant.ts';
import { StorySceneEnum } from '../enum/story-scene.enum.ts';
import { clampUnit } from '../util/clamp-unit.util.ts';
import { loadStoryStage } from '../util/load-story-stage.util.ts';
import { readStoryPosition } from '../util/read-story-position.util.ts';
import { writeStoryState } from '../util/write-story-state.util.ts';

import { StoryPace } from './story-pace.class.ts';
import { StoryTouch } from './story-touch.class.ts';

import type { StoryDataInterface } from '../interface/story-data.interface.ts';
import type { StoryStage } from './story-stage.class.ts';

const STILL_TIME = 7;
const LONGEST_STEP = 0.05;
const GLIDE_RATE = 8.5;
const FARTHEST_GLIDE = 2.2;
const SETTLED = 0.0004;
const AUTO_PLACE_AT = 0.62;
const SCENE_ARRIVAL = 0.02;
const PLACED_START = 0.0001;
const PLACEMENT_TIME = 2.5;
const RESTING_TOUCH = 'a, button';

interface StoryElementsInterface {
    readonly section: HTMLElement;
    readonly frame: HTMLElement;
    readonly picture: HTMLElement;
}

export class StoryFollower {
    private readonly touch: StoryTouch;
    private readonly pace = new StoryPace();
    private readonly listening = new AbortController();
    private readonly watcher = new IntersectionObserver(entries => this.watch(entries.at(-1)?.isIntersecting === true));
    private readonly sizes = new ResizeObserver(() => this.measure());
    private stage: StoryStage | null = null;
    private frameId = 0;
    private lastFrame = 0;
    private top = 0;
    private windowHeight = 1;
    private frameHeight = 1;
    private windows = 0;
    private time = STILL_TIME;
    private placed = 0;
    private isVisible = false;
    private isPaused = false;

    constructor(
        private readonly elements: StoryElementsInterface,
        private readonly data: StoryDataInterface
    ) {
        this.touch = new StoryTouch(elements.frame);
        this.listen();
        this.measure();
        this.windows = this.getTarget();
        this.writeState();
        this.watcher.observe(elements.section);
        [elements.frame, ...elements.frame.querySelectorAll('.story__words > *')].forEach(element => this.sizes.observe(element));
        loadStoryStage(elements.picture, data, this.listening.signal)
            .then(stage => this.enter(stage))
            .catch(() => {
                if (!this.listening.signal.aborted) {
                    this.leaveStage();
                }
            });
    }

    setPaused(isPaused: boolean): void {
        this.isPaused = isPaused;
        this.wake();
    }

    dispose(): void {
        this.listening.abort();
        this.watcher.disconnect();
        this.sizes.disconnect();
        window.cancelAnimationFrame(this.frameId);
        this.leaveStage();
        delete document.documentElement.dataset['story'];
    }

    private listen(): void {
        const { frame, picture, section } = this.elements;
        const { signal } = this.listening;

        document.addEventListener('visibilitychange', () => this.restart(), { signal });
        window.addEventListener('scroll', () => this.wake(), { passive: true, signal });
        frame.addEventListener('pointermove', event => this.move(event), { passive: true, signal });
        frame.addEventListener('pointerdown', event => this.press(event), { passive: true, signal });
        frame.addEventListener('pointerup', () => this.touch.release(), { signal });
        frame.addEventListener('pointercancel', () => this.touch.release(), { signal });
        frame.addEventListener('click', event => this.tap(event), { signal });
        section.addEventListener('focusin', event => this.follow(event), { signal });
        picture.addEventListener('webglcontextlost', () => this.leaveStage(), { capture: true, signal });
    }

    private enter(stage: StoryStage | null): void {
        if (this.listening.signal.aborted) {
            stage?.dispose();
        } else if (isDefined(stage)) {
            this.stage = stage;
            this.elements.picture.append(stage.canvas);
            this.elements.section.dataset['stage'] = 'READY';
            this.measure();
        }
    }

    private leaveStage(): void {
        this.stage?.dispose();
        this.stage = null;
        delete this.elements.section.dataset['stage'];
        this.wake();
    }

    private watch(isVisible: boolean): void {
        this.isVisible = isVisible;
        this.wake();

        if (!isVisible) {
            this.windows = this.getTarget();
            this.writeState();
        }
    }

    private measure(): void {
        const { frame, picture, section } = this.elements;
        const width = Math.max(1, frame.clientWidth);
        const height = Math.max(1, frame.clientHeight);
        const bleed = Math.max(0, picture.clientHeight - height);
        const rooms = this.measureRooms(height);

        this.frameHeight = height;
        this.top = section.getBoundingClientRect().top + window.scrollY;
        this.windowHeight = Math.max(1, (section.offsetHeight - height) / STORY_WINDOWS);

        if (isDefined(this.stage)) {
            this.stage.resize({
                width,
                height,
                bleed,
                pixelRatio: this.pace.getPixelRatio(width, height + bleed),
                isMirrored: window.getComputedStyle(section).direction === 'rtl',
                rooms
            });
            this.advance(0);
        }

        this.wake();
    }

    private measureRooms(height: number): number[] {
        const scenes = [...this.elements.frame.querySelectorAll<HTMLElement>('.story__words')];
        const rooms = scenes.map(words => words.querySelector('h2')?.offsetTop ?? height);

        scenes.forEach((words, index) => words.style.setProperty('--story-room', `${rooms[index]}px`));

        return rooms.map(room => room / height);
    }

    private getTarget(): number {
        return Math.min(STORY_WINDOWS, Math.max(0, (window.scrollY - this.top) / this.windowHeight));
    }

    private wake(): void {
        if (this.frameId === 0 && this.isVisible && !document.hidden && !this.listening.signal.aborted) {
            this.lastFrame = window.performance.now();
            this.frameId = window.requestAnimationFrame(now => this.tick(now));
        }
    }

    private restart(): void {
        window.cancelAnimationFrame(this.frameId);
        this.frameId = 0;
        this.wake();
    }

    private tick(now: number): void {
        const elapsed = Math.max(0, (now - this.lastFrame) / 1000);
        const delta = Math.min(LONGEST_STEP, elapsed);
        const target = this.getTarget();

        this.lastFrame = now;
        this.frameId = 0;
        this.glide(target, delta);
        this.time += this.isPaused ? 0 : delta;
        this.advance(delta);
        this.writeState();
        this.adaptPace(elapsed);

        const isPlacing = this.placed > 0 && this.placed < PLACEMENT_TIME;
        const isAlive = isDefined(this.stage) && (!this.isPaused || this.touch.isMoving || isPlacing);

        if (isAlive || Math.abs(target - this.windows) > SETTLED) {
            this.wakeAfter(now);
        }
    }

    private adaptPace(elapsed: number): void {
        if (!isDefined(this.stage) || elapsed === 0) {
            return;
        }

        if (this.pace.measure(elapsed)) {
            this.measure();
        }

        if (this.pace.isHopeless) {
            this.leaveStage();
        }
    }

    private glide(target: number, delta: number): void {
        const near = Math.min(target + FARTHEST_GLIDE, Math.max(target - FARTHEST_GLIDE, this.windows));

        this.windows = near + (target - near) * (1 - Math.exp(-delta * GLIDE_RATE));
    }

    private wakeAfter(now: number): void {
        this.wake();
        this.lastFrame = now;
    }

    private advance(delta: number): void {
        const { hold, index, transit } = readStoryPosition(this.windows);
        const goal = readStoryPosition(Math.max(this.windows, this.getTarget()));
        const board = STORY_SCENES.findIndex(({ scene }) => scene === StorySceneEnum.BOARD);
        const isBoard = index === board;
        const isBefore = goal.index + Math.round(goal.transit) < board;

        if (this.placed > 0 || (isBoard && (hold > AUTO_PLACE_AT || transit > 0))) {
            this.placed = isBefore ? 0 : this.placed + delta;
        }

        this.stage?.draw({ ...this.touch.step(delta), windows: this.windows, time: this.time, delta, placed: this.placed });
    }

    private writeState(): void {
        writeStoryState(this.elements.section, {
            windows: this.windows,
            isPlaced: this.placed > 0,
            scrolled: clampUnit((window.scrollY - this.top - STORY_WINDOWS * this.windowHeight) / this.frameHeight)
        });
    }

    private isAt(scene: StorySceneEnum): boolean {
        return this.elements.section.dataset['scene'] === scene;
    }

    private move(event: PointerEvent): void {
        if (isDefined(this.stage)) {
            this.touch.move(event, this.isAt(StorySceneEnum.CUBE));
            this.wake();
        }
    }

    private press(event: PointerEvent): void {
        if (isDefined(this.stage) && !(event.target instanceof Element && isDefined(event.target.closest(RESTING_TOUCH)))) {
            this.touch.press(event);
            this.wake();
        }
    }

    private tap(event: MouseEvent): void {
        const { target } = event;
        const control = target instanceof Element ? target.closest(RESTING_TOUCH) : null;

        if (control instanceof HTMLElement && isDefined(control.dataset['storyPlace'])) {
            this.place();
            control.parentElement?.querySelector('a')?.focus({ preventScroll: true });
        } else if (!isDefined(control)) {
            const point = this.touch.ripple(event);

            if (this.isAt(StorySceneEnum.BOARD) && this.stage?.findCell(point) === this.data.opening.target) {
                this.place();
            }
        }

        this.wake();
    }

    private place(): void {
        this.placed = Math.max(PLACED_START, this.placed);
        this.writeState();
    }

    private follow({ target }: FocusEvent): void {
        const article = target instanceof Element ? target.closest('[data-story-scene]') : null;
        const name = article instanceof HTMLElement ? article.dataset['storyScene'] : null;
        const index = STORY_SCENES.findIndex(({ scene }) => scene === name);

        if (index !== -1 && this.elements.section.dataset['words'] !== name) {
            const start = STORY_SCENES.slice(0, index).reduce((sum, { hold, transit }) => sum + hold + transit, SCENE_ARRIVAL);

            window.scrollTo({ top: this.top + start * this.windowHeight });
        }
    }
}

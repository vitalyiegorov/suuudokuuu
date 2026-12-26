import type { StoryInputInterface } from '../interfaces/story-input.interface.ts';

const FOLLOW_RATE = 9;
const FADE_RATE = 2.2;
const SPIN_RATE = 4.8;
const SPIN_FRICTION = 2.6;
const PULSE_END = 9;
const STILL = 0.01;
const FLICK = 0.35;

type TouchInputType = Pick<StoryInputInterface, 'pointerForce' | 'pointerX' | 'pointerY' | 'pulseAge' | 'pulseX' | 'pulseY' | 'spin'>;

export class StoryTouch {
    private readonly target = { x: 0, y: 0 };
    private readonly point = { x: 0, y: 0 };
    private readonly pulse = { x: 0, y: 0, age: PULSE_END };
    private force = 0;
    private spin = 0;
    private speed = 0;
    private dragX = 0;
    private isHeld = false;

    constructor(private readonly frame: HTMLElement) {}

    get isMoving(): boolean {
        return this.force > STILL || this.pulse.age < PULSE_END / 4 || Math.abs(this.speed) > STILL;
    }

    move(event: PointerEvent, canSpin: boolean): void {
        if (!event.isPrimary) {
            return;
        }

        const { x, y } = this.read(event);
        const drag = event.clientX - this.dragX;

        this.isHeld &&= event.buttons > 0;

        if (canSpin && this.isHeld) {
            this.speed = drag * FLICK;
            this.spin += (drag / window.innerWidth) * SPIN_RATE;
        }

        this.dragX = event.clientX;
        this.target.x = x;
        this.target.y = y;
        this.force = 1;
    }

    press(event: PointerEvent): void {
        if (!event.isPrimary) {
            this.release();

            return;
        }

        const { x, y } = this.read(event);

        this.isHeld = true;
        this.dragX = event.clientX;
        this.target.x = x;
        this.target.y = y;
        this.point.x = event.pointerType === 'mouse' ? this.point.x : x;
        this.point.y = event.pointerType === 'mouse' ? this.point.y : y;
        this.force = 1;
    }

    release(): void {
        this.isHeld = false;
    }

    ripple(event: MouseEvent): { readonly x: number; readonly y: number } {
        const point = this.read(event);

        Object.assign(this.pulse, point, { age: 0 });

        return point;
    }

    step(delta: number): TouchInputType {
        const follow = 1 - Math.exp(-delta * FOLLOW_RATE);

        this.point.x += (this.target.x - this.point.x) * follow;
        this.point.y += (this.target.y - this.point.y) * follow;
        this.force *= Math.exp(-delta * FADE_RATE);
        this.speed *= Math.exp(-delta * SPIN_FRICTION);
        this.spin += this.speed * delta;
        this.pulse.age = Math.min(PULSE_END, this.pulse.age + delta);

        return {
            pointerX: this.point.x,
            pointerY: this.point.y,
            pointerForce: this.force,
            pulseX: this.pulse.x,
            pulseY: this.pulse.y,
            pulseAge: this.pulse.age,
            spin: this.spin
        };
    }

    private read({ clientX, clientY }: MouseEvent): { readonly x: number; readonly y: number } {
        const { height, left, top, width } = this.frame.getBoundingClientRect();

        return { x: ((clientX - left) / width) * 2 - 1, y: 1 - ((clientY - top) / height) * 2 };
    }
}

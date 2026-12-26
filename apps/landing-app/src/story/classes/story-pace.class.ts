const SAMPLE_FRAMES = 45;
const LONGEST_FRAME = 0.15;
const SLOW_FRAME = 0.021;
const HOPELESS_FRAME = 0.09;
const WORTHWHILE_GAIN = 0.88;
const RATIO_STEP = 0.3;
const LOWEST_RATIO = 1;
const HIGHEST_RATIO = 2;
const MOST_PIXELS = 4_600_000;

export class StoryPace {
    isHopeless = false;

    private limit = HIGHEST_RATIO;
    private used = LOWEST_RATIO;
    private previous = HIGHEST_RATIO;
    private frames = 0;
    private elapsed = 0;
    private lastAverage = 0;
    private isSettled = false;

    getPixelRatio(width: number, height: number): number {
        this.used = Math.min(this.limit, window.devicePixelRatio, Math.sqrt(MOST_PIXELS / (width * height)));

        return this.used;
    }

    measure(delta: number): boolean {
        this.frames += 1;
        this.elapsed += Math.min(LONGEST_FRAME, delta);

        if (this.frames < SAMPLE_FRAMES) {
            return false;
        }

        const average = this.elapsed / this.frames;

        this.frames = 0;
        this.elapsed = 0;

        return this.judge(average);
    }

    private judge(average: number): boolean {
        const { lastAverage, used } = this;
        const hasHelped = lastAverage === 0 || average < lastAverage * WORTHWHILE_GAIN;
        const canAdapt = !this.isSettled && average >= SLOW_FRAME;
        const canStepDown = canAdapt && hasHelped && used > LOWEST_RATIO;

        this.isSettled ||= canAdapt ? !canStepDown : lastAverage > 0;
        this.isHopeless = !canStepDown && average > HOPELESS_FRAME;

        if (canStepDown) {
            this.lastAverage = average;
            this.previous = this.limit;
            this.limit = Math.max(LOWEST_RATIO, used - RATIO_STEP);
        } else if (canAdapt && !hasHelped) {
            this.limit = this.previous;
        }

        return canAdapt && (canStepDown || !hasHelped) && !this.isHopeless;
    }
}

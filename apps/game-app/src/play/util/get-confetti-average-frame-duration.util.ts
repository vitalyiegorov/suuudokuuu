const frameSmoothing = 0.1;

export const getConfettiAverageFrameDuration = (previousAverage: number, frameDurationMilliseconds: number): number => {
    'worklet';

    if (previousAverage === 0) {
        return frameDurationMilliseconds;
    }

    return previousAverage + (frameDurationMilliseconds - previousAverage) * frameSmoothing;
};

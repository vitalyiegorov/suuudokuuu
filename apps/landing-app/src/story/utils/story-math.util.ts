export const clampUnit = (value: number): number => Math.min(1, Math.max(0, value));

export const smoothBetween = (from: number, to: number, value: number): number => {
    const unit = clampUnit((value - from) / (to - from));

    return unit * unit * (3 - 2 * unit);
};

export const bell = (distance: number, width: number): number => Math.exp(-(distance * distance) / width);

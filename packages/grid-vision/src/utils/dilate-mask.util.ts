import type { BinaryImageInterface } from '../interfaces/binary-image.interface';

const dilateAlongAxis = (mask: BinaryImageInterface, radius: number, spreadValue: number, isHorizontal: boolean) => {
    const { width, height, data: source } = mask;
    const data = source.slice();
    const lineCount = isHorizontal ? height : width;
    const length = isHorizontal ? width : height;
    const step = isHorizontal ? 1 : width;
    const lineStep = isHorizontal ? width : 1;

    for (let line = 0; line < lineCount; line += 1) {
        const start = line * lineStep;
        let wasSpreading = false;

        for (let index = start, position = 0; position < length; position += 1, index += step) {
            const isSpreading = source[index] === spreadValue;

            if (isSpreading !== wasSpreading) {
                const first = isSpreading && position > radius ? position - radius : 0;
                const end = position + radius < length ? position + radius : length;
                const spreadEnd = start + (isSpreading ? position : end) * step;

                for (let spread = start + (isSpreading ? first : position) * step; spread < spreadEnd; spread += step) {
                    data[spread] = spreadValue;
                }

                wasSpreading = isSpreading;
            }
        }
    }

    return { width, height, data };
};

export const dilateMask = (mask: BinaryImageInterface, radius: number, spreadValue = 1): BinaryImageInterface =>
    dilateAlongAxis(dilateAlongAxis(mask, radius, spreadValue, true), radius, spreadValue, false);

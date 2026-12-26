import type { BinaryImageInterface } from '../interface/binary-image.interface.ts';

export const dilateMask = ({ width, height, data: mask }: BinaryImageInterface, radius: number, spreadValue = 1): BinaryImageInterface => {
    let source = mask;
    let data = source.slice();

    const dilateLine = (start: number, length: number, step: number): void => {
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
    };

    for (let row = 0; row < height; row += 1) {
        dilateLine(row * width, width, 1);
    }

    source = data;
    data = source.slice();

    for (let column = 0; column < width; column += 1) {
        dilateLine(column, height, width);
    }

    return { width, height, data };
};

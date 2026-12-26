import type { BinaryImageInterface } from '../interface/binary-image.interface';
import type { GrayImageInterface } from '../interface/gray-image.interface';

const buildIntegralImage = ({ width, height, data }: GrayImageInterface): Float64Array => {
    const stride = width + 1;
    const integral = new Float64Array(stride * (height + 1));

    for (let y = 0; y < height; y += 1) {
        const source = y * width;
        const above = y * stride + 1;
        const current = above + stride;
        let rowSum = 0;

        for (let x = 0; x < width; x += 1) {
            rowSum += data[source + x] ?? 0;
            integral[current + x] = (integral[above + x] ?? 0) + rowSum;
        }
    }

    return integral;
};

export const adaptiveThreshold = (image: GrayImageInterface, radius: number, sensitivity: number): BinaryImageInterface => {
    const { width, height, data: source } = image;
    const stride = width + 1;
    const integral = buildIntegralImage(image);
    const data = new Uint8Array(width * height);
    const paperRatio = 1 - sensitivity;

    for (let y = 0; y < height; y += 1) {
        const top = y > radius ? y - radius : 0;
        const bottom = y + radius + 1 < height ? y + radius + 1 : height;
        const topRow = top * stride;
        const bottomRow = bottom * stride;
        const windowHeight = bottom - top;
        const offset = y * width;

        for (let x = 0; x < width; x += 1) {
            const left = x > radius ? x - radius : 0;
            const right = x + radius + 1 < width ? x + radius + 1 : width;
            const windowSum =
                (integral[bottomRow + right] ?? 0) -
                (integral[topRow + right] ?? 0) -
                (integral[bottomRow + left] ?? 0) +
                (integral[topRow + left] ?? 0);

            if ((source[offset + x] ?? 0) * (right - left) * windowHeight < windowSum * paperRatio) {
                data[offset + x] = 1;
            }
        }
    }

    return { width, height, data };
};

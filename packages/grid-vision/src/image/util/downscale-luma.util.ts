import type { GrayImageInterface } from '../interface/gray-image.interface';

const listSpans = (count: number, scale: number): Int32Array => {
    const spans = new Int32Array(2 * count);

    for (let position = 0; position < count; position += 1) {
        const start = Math.floor(position * scale);

        spans[2 * position] = start;
        spans[2 * position + 1] = Math.max(start + 1, Math.floor((position + 1) * scale));
    }

    return spans;
};

export const downscaleLuma = (luma: GrayImageInterface, scale: number): GrayImageInterface => {
    if (scale === 1) {
        return luma;
    }

    const { data: source, width: sourceWidth } = luma;
    const width = Math.floor(sourceWidth / scale);
    const height = Math.floor(luma.height / scale);
    const data = new Float32Array(width * height);
    const columns = listSpans(width, scale);
    const rows = listSpans(height, scale);

    for (let index = 0, y = 0; y < height; y += 1) {
        const startY = rows[2 * y] ?? 0;
        const endY = rows[2 * y + 1] ?? 0;

        for (let x = 0; x < width; x += 1, index += 1) {
            const startX = columns[2 * x] ?? 0;
            const endX = columns[2 * x + 1] ?? 0;
            let sum = 0;

            for (let row = startY * sourceWidth; row < endY * sourceWidth; row += sourceWidth) {
                for (let position = row + startX; position < row + endX; position += 1) {
                    sum += source[position] ?? 0;
                }
            }

            data[index] = sum / ((endX - startX) * (endY - startY));
        }
    }

    return { width, height, data };
};

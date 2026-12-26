import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from 'three';

import { isDefined } from '@rnw-community/shared';

const GLYPH_SIZE = 192;
const COLUMNS = 5;
const ROWS = 2;
const DIGITS = 9;
const GLYPH_FILL = 0.74;

export const createDigitTexture = (fontFamily: string): CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = GLYPH_SIZE * COLUMNS;
    canvas.height = GLYPH_SIZE * ROWS;
    const context = canvas.getContext('2d');

    if (isDefined(context)) {
        context.fillStyle = 'black';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = 'white';
        context.font = `600 ${GLYPH_SIZE * GLYPH_FILL}px ${fontFamily}`;
        context.textAlign = 'center';
        context.textBaseline = 'alphabetic';

        for (let digit = 0; digit < DIGITS; digit += 1) {
            const glyph = String(digit + 1);
            const { actualBoundingBoxAscent, actualBoundingBoxDescent } = context.measureText(glyph);
            const x = ((digit % COLUMNS) + 0.5) * GLYPH_SIZE;
            const y = (Math.floor(digit / COLUMNS) + 0.5) * GLYPH_SIZE + (actualBoundingBoxAscent - actualBoundingBoxDescent) / 2;

            context.fillText(glyph, x, y);
        }
    }

    const texture = new CanvasTexture(canvas);
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = 4;

    return texture;
};

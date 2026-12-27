import { createCanvas } from '@napi-rs/canvas';

import { randomInk, randomPaper, symmetricRadians, toColor } from './random-style.ts';

import type { SeededRandom } from './seeded-random.ts';
import type { Canvas, SKRSContext2D } from '@napi-rs/canvas';

const GRID_SIZE = 9;
const BOX_SIZE = 3;
const STYLE = {
    referenceGridSize: 450,
    thinLineWidth: { minimum: 0.8, maximum: 2.2 },
    thickLineWidth: { minimum: 2.5, maximum: 6 },
    boxedStyleChance: 0.25,
    boxGap: { minimum: 0.008, maximum: 0.02 },
    givenFillLevel: { minimum: 200, maximum: 240 },
    givenFillChance: 0.3,
    boxedLineWidth: { minimum: 0.7, maximum: 1.6 },
    digitSize: { minimum: 0.45, maximum: 0.7 },
    strokeChance: 0.3,
    strokeWidthRatio: 0.06,
    boldChance: 0.3,
    digitOffset: { minimum: -0.07, maximum: 0.07 },
    digitTiltDegrees: 8,
    digitScaleX: { minimum: 0.85, maximum: 1.15 },
    digitScaleY: { minimum: 0.9, maximum: 1.1 },
    gridSize: { minimum: 300, maximum: 520 },
    paperMargin: { minimum: 0.03, maximum: 0.1 }
} as const;

const drawLinedGrid = (context: SKRSContext2D, random: SeededRandom, size: number): number[] => {
    const thinWidth = (random.between(STYLE.thinLineWidth) * size) / STYLE.referenceGridSize;
    const thickWidth = (random.between(STYLE.thickLineWidth) * size) / STYLE.referenceGridSize;
    const cell = size / GRID_SIZE;

    for (let line = 0; line <= GRID_SIZE; line += 1) {
        const position = Math.min(Math.max(line * cell, thickWidth / 2), size - thickWidth / 2);

        context.lineWidth = line % BOX_SIZE === 0 ? thickWidth : thinWidth;
        context.beginPath();
        context.moveTo(position, 0);
        context.lineTo(position, size);
        context.moveTo(0, position);
        context.lineTo(size, position);
        context.stroke();
    }

    return Array.from({ length: GRID_SIZE }, (_, index) => index * cell);
};

const drawBoxedGrid = (context: SKRSContext2D, random: SeededRandom, size: number): number[] => {
    const gap = size * random.between(STYLE.boxGap);
    const boxSize = (size - 2 * gap) / BOX_SIZE;
    const cell = boxSize / BOX_SIZE;
    const origins = Array.from(
        { length: GRID_SIZE },
        (_, index) => Math.floor(index / BOX_SIZE) * (boxSize + gap) + (index % BOX_SIZE) * cell
    );
    const givenFill = toColor(
        random.between(STYLE.givenFillLevel),
        random.between(STYLE.givenFillLevel),
        random.between(STYLE.givenFillLevel)
    );

    context.lineWidth = random.between(STYLE.boxedLineWidth);

    for (const y of origins) {
        for (const x of origins) {
            context.fillStyle = random.chance(STYLE.givenFillChance) ? givenFill : 'rgba(0, 0, 0, 0)';
            context.fillRect(x, y, cell, cell);
            context.strokeRect(x, y, cell, cell);
        }
    }

    return origins;
};

const drawDigit = (context: SKRSContext2D, random: SeededRandom, digit: string): void => {
    context.rotate(random.between(symmetricRadians(STYLE.digitTiltDegrees)));
    context.scale(random.between(STYLE.digitScaleX), random.between(STYLE.digitScaleY));
    context.fillText(digit, 0, 0);
    context.strokeText(digit, 0, 0);
};

const setDigitStyle = (context: SKRSContext2D, random: SeededRandom, cellSize: number): number => {
    const fontSize = cellSize * random.between(STYLE.digitSize);

    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.lineWidth = random.chance(STYLE.strokeChance) ? random.between({ minimum: 0, maximum: fontSize * STYLE.strokeWidthRatio }) : 0;

    return fontSize;
};

export const createFlatGridRenderer =
    (random: SeededRandom) =>
    (puzzle: string, fontFamily: string, handwritten = ''): Canvas => {
        const size = random.integer(STYLE.gridSize);
        const margin = Math.round(size * random.between(STYLE.paperMargin));
        const canvas = createCanvas(size + 2 * margin, size + 2 * margin);
        const context = canvas.getContext('2d');
        const ink = randomInk(random);

        context.fillStyle = randomPaper(random);
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.translate(margin, margin);
        context.strokeStyle = ink;

        const origins = random.chance(STYLE.boxedStyleChance) ? drawBoxedGrid(context, random, size) : drawLinedGrid(context, random, size);

        context.fillStyle = ink;
        context.strokeStyle = ink;

        const cellSize = (origins[1] ?? 0) - (origins[0] ?? 0);
        const fontSize = setDigitStyle(context, random, cellSize);

        context.font = `${random.chance(STYLE.boldChance) ? 'bold ' : ''}${fontSize.toFixed(1)}px "${fontFamily}"`;

        for (let index = 0; index < puzzle.length; index += 1) {
            if (puzzle[index] !== '.') {
                context.save();
                if (handwritten[index] === 'h') {
                    context.fillStyle = index % 2 === 0 ? 'rgb(25, 65, 190)' : 'rgb(145, 145, 145)';
                    context.strokeStyle = context.fillStyle;
                }
                context.translate(
                    (origins[index % GRID_SIZE] ?? 0) + cellSize * (0.5 + random.between(STYLE.digitOffset)),
                    (origins[Math.floor(index / GRID_SIZE)] ?? 0) + cellSize * (0.5 + random.between(STYLE.digitOffset))
                );
                drawDigit(context, random, puzzle.charAt(index));
                context.restore();
            }
        }

        return canvas;
    };

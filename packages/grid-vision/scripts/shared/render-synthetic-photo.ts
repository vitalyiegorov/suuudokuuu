import { createCanvas } from '@napi-rs/canvas';

import { solveHomography } from '../../src/board/util/solve-homography.util.ts';

import { randomInk, randomPaper, symmetricRadians } from './random-style.ts';

import type { PointInterface } from '../../src/board/interface/point.interface.ts';
import type { SeededRandom } from './seeded-random.ts';
import type { Canvas, ImageData, SKRSContext2D } from '@napi-rs/canvas';

const BOX_SIZE = 3;
const RGBA = 4;
const MAXIMUM_CHANNEL = 255;
const GRAIN_CENTER = 1.5;
const STYLE = {
    clutterClearance: 1.1,
    clutterCount: { minimum: 4, maximum: 20 },
    clutterLineWidth: { minimum: 1, maximum: 6 },
    clutterMinimumSize: 10,
    clutterFontSize: { minimum: 10, maximum: 30 },
    quadSide: { minimum: 0.55, maximum: 0.88 },
    quadShift: { minimum: -0.08, maximum: 0.08 },
    quadRotationDegrees: 10,
    cornerJitter: { minimum: -0.06, maximum: 0.06 },
    lightBase: { minimum: 0.55, maximum: 1 },
    lightSlope: { minimum: -0.35, maximum: 0.35 },
    lightLimit: { minimum: 0.35, maximum: 1.15 },
    noise: { minimum: 0, maximum: 12 },
    photoHeight: { minimum: 480, maximum: 800 },
    photoWidthRatio: { minimum: 1.1, maximum: 1.6 },
    maximumPhotoSide: 800,
    blurRadius: { minimum: 0, maximum: 1.4 }
} as const;

const clipAroundQuad = (context: SKRSContext2D, quad: readonly PointInterface[]): void => {
    const centerX = quad.reduce((total, corner) => total + corner.x, 0) / quad.length;
    const centerY = quad.reduce((total, corner) => total + corner.y, 0) / quad.length;
    const [first = { x: 0, y: 0 }, ...rest] = quad.map(corner => ({
        x: centerX + (corner.x - centerX) * STYLE.clutterClearance,
        y: centerY + (corner.y - centerY) * STYLE.clutterClearance
    }));

    context.beginPath();
    context.rect(0, 0, context.canvas.width, context.canvas.height);
    context.moveTo(first.x, first.y);
    for (const corner of rest) {
        context.lineTo(corner.x, corner.y);
    }
    context.closePath();
    context.clip('evenodd');
};

const drawClutter = (context: SKRSContext2D, random: SeededRandom, quad: readonly PointInterface[]): void => {
    const { width, height } = context.canvas;

    context.save();
    clipAroundQuad(context, quad);

    for (let item = 0; item < random.integer(STYLE.clutterCount); item += 1) {
        context.fillStyle = random.chance(0.5) ? randomInk(random) : randomPaper(random);
        context.strokeStyle = context.fillStyle;
        context.lineWidth = random.between(STYLE.clutterLineWidth);

        if (random.chance(0.5)) {
            context.fillRect(
                random.between({ minimum: 0, maximum: width }),
                random.between({ minimum: 0, maximum: height }),
                random.between({ minimum: STYLE.clutterMinimumSize, maximum: width / 2 }),
                random.between({ minimum: STYLE.clutterMinimumSize, maximum: height / BOX_SIZE })
            );
        } else {
            context.font = `${random.integer(STYLE.clutterFontSize)}px sans-serif`;
            context.fillText(
                'Puzzle 1234 Sudoku news',
                random.between({ minimum: 0, maximum: width }),
                random.between({ minimum: 0, maximum: height })
            );
        }
    }

    context.restore();
};

const placeQuad = (random: SeededRandom, photo: Canvas, flat: Canvas): PointInterface[] => {
    const { width, height } = photo;
    const aspect = flat.height / flat.width;
    const side = Math.min(width, height / aspect) * random.between(STYLE.quadSide);
    const centerX = width / 2 + random.between(STYLE.quadShift) * width;
    const centerY = height / 2 + random.between(STYLE.quadShift) * height;
    const rotation = random.between(symmetricRadians(STYLE.quadRotationDegrees));
    const unitCorners = [
        { x: -0.5, y: -0.5 },
        { x: 0.5, y: -0.5 },
        { x: 0.5, y: 0.5 },
        { x: -0.5, y: 0.5 }
    ];

    return unitCorners.map(unit => {
        const jitterX = unit.x + random.between(STYLE.cornerJitter);
        const jitterY = (unit.y + random.between(STYLE.cornerJitter)) * aspect;

        return {
            x: Math.min(Math.max(centerX + side * (jitterX * Math.cos(rotation) - jitterY * Math.sin(rotation)), 0), width - 1),
            y: Math.min(Math.max(centerY + side * (jitterX * Math.sin(rotation) + jitterY * Math.cos(rotation)), 0), height - 1)
        };
    });
};

const projectFlat = ({ data: photo, width: photoWidth }: ImageData, flat: Canvas, homography: Float64Array): void => {
    const flatPixels = flat.getContext('2d').getImageData(0, 0, flat.width, flat.height).data;
    const [h00 = 0, h01 = 0, h02 = 0, h10 = 0, h11 = 0, h12 = 0, h20 = 0, h21 = 0, h22 = 0] = homography;

    for (let index = 0; index < photo.length / RGBA; index += 1) {
        const x = (index % photoWidth) + 0.5;
        const y = Math.floor(index / photoWidth) + 0.5;
        const depth = h20 * x + h21 * y + h22;
        const flatX = Math.floor((h00 * x + h01 * y + h02) / depth);
        const flatY = Math.floor((h10 * x + h11 * y + h12) / depth);

        if (flatX >= 0 && flatY >= 0 && flatX < flat.width && flatY < flat.height) {
            photo.set(flatPixels.subarray((flatY * flat.width + flatX) * RGBA, (flatY * flat.width + flatX + 1) * RGBA), index * RGBA);
        }
    }
};

const applyLightingAndNoise = ({ data: photo, width, height }: ImageData, random: SeededRandom): void => {
    const base = random.between(STYLE.lightBase);
    const slopeX = random.between(STYLE.lightSlope);
    const slopeY = random.between(STYLE.lightSlope);
    const noise = random.between(STYLE.noise);

    for (let index = 0; index < photo.length; index += 1) {
        const pixel = Math.floor(index / RGBA);
        const light = base + (slopeX * (pixel % width)) / width + (slopeY * Math.floor(pixel / width)) / height;
        const grain = (random.next() + random.next() + random.next() - GRAIN_CENTER) * noise;
        const limitedLight = Math.min(Math.max(light, STYLE.lightLimit.minimum), STYLE.lightLimit.maximum);

        photo[index] = index % RGBA === RGBA - 1 ? MAXIMUM_CHANNEL : (photo[index] ?? 0) * limitedLight + grain;
    }
};

const resizeToQuad = (flat: Canvas, quad: readonly PointInterface[]): Canvas => {
    const [topLeft = { x: 0, y: 0 }, topRight = topLeft] = quad;
    const scale = Math.min(1, Math.hypot(topRight.x - topLeft.x, topRight.y - topLeft.y) / flat.width);
    const resized = createCanvas(Math.round(flat.width * scale), Math.round(flat.height * scale));

    resized.getContext('2d').drawImage(flat, 0, 0, resized.width, resized.height);

    return resized;
};

export const photographCanvas = (random: SeededRandom, flat: Canvas): Canvas => {
    const height = random.integer(STYLE.photoHeight);
    const width = Math.min(STYLE.maximumPhotoSide, Math.round((height * flat.width * random.between(STYLE.photoWidthRatio)) / flat.height));
    const photo = createCanvas(width, height);
    const context = photo.getContext('2d');
    const quad = placeQuad(random, photo, flat);
    const resized = resizeToQuad(flat, quad);
    const flatCorners = [
        { x: 0, y: 0 },
        { x: resized.width, y: 0 },
        { x: resized.width, y: resized.height },
        { x: 0, y: resized.height }
    ];
    const homography = solveHomography(quad, flatCorners) ?? Float64Array.of(1, 0, 0, 0, 1, 0, 0, 0, 1);

    context.fillStyle = randomPaper(random);
    context.fillRect(0, 0, width, height);
    drawClutter(context, random, quad);

    const imageData = context.getImageData(0, 0, width, height);

    projectFlat(imageData, resized, homography);
    applyLightingAndNoise(imageData, random);
    context.putImageData(imageData, 0, 0);

    const blurred = createCanvas(width, height);
    const blurredContext = blurred.getContext('2d');

    blurredContext.filter = `blur(${random.between(STYLE.blurRadius).toFixed(2)}px)`;
    blurredContext.drawImage(photo, 0, 0);

    return blurred;
};

import { adaptiveThreshold } from './adaptive-threshold.util';
import { dilateMask } from './dilate-mask.util';
import { keepThinInk } from './keep-thin-ink.util';
import { labelComponents } from './label-components.util';

import type { BinaryImageInterface } from '../interfaces/binary-image.interface';
import type { ConnectedComponentInterface } from '../interfaces/connected-component.interface';
import type { GrayImageInterface } from '../interfaces/gray-image.interface';
import type { PointInterface } from '../interfaces/point.interface';

const GRID_THRESHOLD_RADIUS_RATIO = 0.025;
const GRID_THRESHOLD_SENSITIVITY = 0.1;
const BRIDGE_RADIUS_RATIO = 0.008;
const MINIMUM_GRID_SIDE_RATIO = 0.25;
const MAXIMUM_CANDIDATE_COUNT = 3;

const findInComponent = (mask: BinaryImageInterface, labels: Int32Array, label: number, range: readonly [number, number, number]) => {
    const { data } = mask;
    const [from, to, step] = range;

    for (let index = from; index !== to; index += step) {
        if (data[index] === 1 && labels[index] === label) {
            return index;
        }
    }

    return -1;
};

const findCorners = (mask: BinaryImageInterface, labels: Int32Array, component: ConnectedComponentInterface): PointInterface[] => {
    const { label, minX, maxX, minY, maxY } = component;
    const corners = [
        { x: 0, y: 0, score: Infinity },
        { x: 0, y: 0, score: -Infinity },
        { x: 0, y: 0, score: -Infinity },
        { x: 0, y: 0, score: Infinity }
    ];

    for (let y = minY; y <= maxY; y += 1) {
        const offset = y * mask.width;
        const first = findInComponent(mask, labels, label, [offset + minX, offset + maxX + 1, 1]);

        if (first !== -1) {
            const left = first - offset;
            const right = findInComponent(mask, labels, label, [offset + maxX, first - 1, -1]) - offset;

            corners[0] = left + y < corners[0].score ? { x: left, y, score: left + y } : corners[0];
            corners[1] = right - y > corners[1].score ? { x: right + 1, y, score: right - y } : corners[1];
            corners[2] = right + y > corners[2].score ? { x: right + 1, y: y + 1, score: right + y } : corners[2];
            corners[3] = left - y < corners[3].score ? { x: left, y: y + 1, score: left - y } : corners[3];
        }
    }

    return corners;
};

export const findGridCorners = (gray: GrayImageInterface, isFusedSearch: boolean): PointInterface[][] => {
    const longestSide = Math.max(gray.width, gray.height);
    const minimumSide = MINIMUM_GRID_SIDE_RATIO * Math.min(gray.width, gray.height);
    const mask = adaptiveThreshold(gray, Math.round(longestSide * GRID_THRESHOLD_RADIUS_RATIO), GRID_THRESHOLD_SENSITIVITY);
    const bridgeRadius = Math.max(1, Math.round(longestSide * BRIDGE_RADIUS_RATIO));
    const inkMask = isFusedSearch ? keepThinInk(mask, bridgeRadius) : mask;

    return [inkMask, dilateMask(inkMask, bridgeRadius)]
        .map(labelComponents)
        .flatMap(({ labels, components }) =>
            components
                .filter(component => component.maxX - component.minX >= minimumSide && component.maxY - component.minY >= minimumSide)
                .map(component => ({ labels, component, area: (component.maxX - component.minX) * (component.maxY - component.minY) }))
        )
        .sort((first, second) => second.area - first.area)
        .slice(0, MAXIMUM_CANDIDATE_COUNT)
        .map(({ labels, component }) => findCorners(inkMask, labels, component));
};

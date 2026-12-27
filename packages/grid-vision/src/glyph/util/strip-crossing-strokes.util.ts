import { labelComponents } from '../../image/util/label-components.util.ts';
import { CROP_SIZE } from '../constant/crop-size.constant.ts';

import type { ConnectedComponentInterface } from '../../image/interface/connected-component.interface.ts';

const CROSSING_EDGE = 1;
const STROKE_HALF_WIDTH = 3;
const OPPOSITE_EDGES = [
    [0, 2],
    [1, 3]
];

const findTouchedEdges = (component: ConnectedComponentInterface): number[] =>
    [
        component.minY <= CROSSING_EDGE,
        component.maxX >= CROP_SIZE - 1 - CROSSING_EDGE,
        component.maxY >= CROP_SIZE - 1 - CROSSING_EDGE,
        component.minX <= CROSSING_EDGE
    ].flatMap((isTouched, edge) => (isTouched ? [edge] : []));

const findCrossedEdges = (component: ConnectedComponentInterface): number[] => {
    const edges = findTouchedEdges(component);

    return OPPOSITE_EDGES.find(pair => pair.every(edge => edges.includes(edge))) ?? [];
};

const measureEdgeContact = (labels: Int32Array, label: number, edge: number) => {
    const isRowEdge = edge % 2 === 0;
    const first = edge === 1 || edge === 2 ? CROP_SIZE - 1 - CROSSING_EDGE : 0;
    let sumX = 0;
    let sumY = 0;
    let count = 0;

    const { length } = labels;
    const size = CROP_SIZE;

    for (let pixel = 0; pixel < length; pixel += 1) {
        const across = isRowEdge ? Math.floor(pixel / size) : pixel % size;

        if (labels[pixel] === label && across >= first && across <= first + CROSSING_EDGE) {
            sumX += pixel % size;
            sumY += Math.floor(pixel / size);
            count += 1;
        }
    }

    return { x: sumX / count, y: sumY / count };
};

const eraseCrossingChord = (data: Uint8Array, labels: Int32Array, component: ConnectedComponentInterface): void => {
    const [first, second] = findCrossedEdges(component).map(edge => measureEdgeContact(labels, component.label, edge));

    if (!first || !second) {
        return;
    }

    const length = Math.max(1, Math.hypot(second.x - first.x, second.y - first.y));

    const pixelCount = data.length;
    const size = CROP_SIZE;

    for (let pixel = 0; pixel < pixelCount; pixel += 1) {
        const x = pixel % size;
        const y = Math.floor(pixel / size);
        const distance = Math.abs((second.x - first.x) * (first.y - y) - (first.x - x) * (second.y - first.y)) / length;

        if (labels[pixel] === component.label && distance <= STROKE_HALF_WIDTH) {
            data[pixel] = 0;
        }
    }
};

export const stripCrossingStrokes = (source: Uint8Array) => {
    const crop = { width: CROP_SIZE, height: CROP_SIZE, data: source };
    const labelled = labelComponents(crop);
    const { labels, components } = labelled;
    const crossingPieces = components.filter(component => findCrossedEdges(component).length > 0);

    if (crossingPieces.length === 0) {
        return labelled;
    }

    const data = source.slice();
    const isCrossingLabel = new Uint8Array(components.length + 1);

    for (const component of crossingPieces) {
        isCrossingLabel[component.label] = 1;
        eraseCrossingChord(data, labels, component);
    }

    const stripped = labelComponents({ ...crop, data });
    const crossedEdges = new Set(crossingPieces.flatMap(findCrossedEdges));
    const isRemainder = [false, ...stripped.components.map(remainder => findTouchedEdges(remainder).some(edge => crossedEdges.has(edge)))];

    const pixelCount = data.length;

    for (let pixel = 0; pixel < pixelCount; pixel += 1) {
        if (isCrossingLabel[labels[pixel] ?? 0] === 1 && isRemainder[stripped.labels[pixel] ?? 0] === true) {
            data[pixel] = 0;
        }
    }

    return labelComponents({ ...crop, data });
};

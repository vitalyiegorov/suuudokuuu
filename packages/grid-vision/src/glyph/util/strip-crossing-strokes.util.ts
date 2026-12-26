import { labelComponents } from '../../image/util/label-components.util';

import type { BinaryImageInterface } from '../../image/interface/binary-image.interface';
import type { ConnectedComponentInterface } from '../../image/interface/connected-component.interface';

const CROSSING_EDGE = 1;
const STROKE_HALF_WIDTH = 3;
const OPPOSITE_EDGES = [
    [0, 2],
    [1, 3]
];

const findTouchedEdges = (component: ConnectedComponentInterface, size: number): number[] =>
    [
        component.minY <= CROSSING_EDGE,
        component.maxX >= size - 1 - CROSSING_EDGE,
        component.maxY >= size - 1 - CROSSING_EDGE,
        component.minX <= CROSSING_EDGE
    ].flatMap((isTouched, edge) => (isTouched ? [edge] : []));

const findCrossedEdges = (component: ConnectedComponentInterface, size: number): number[] => {
    const edges = findTouchedEdges(component, size);

    return OPPOSITE_EDGES.find(pair => pair.every(edge => edges.includes(edge))) ?? [];
};

const measureEdgeContact = (labels: Int32Array, label: number, edge: number, size: number) => {
    const isRowEdge = edge % 2 === 0;
    const first = edge === 1 || edge === 2 ? size - 1 - CROSSING_EDGE : 0;
    let sumX = 0;
    let sumY = 0;
    let count = 0;

    const { length } = labels;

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

const eraseCrossingChord = (data: Uint8Array, labels: Int32Array, component: ConnectedComponentInterface, size: number): void => {
    const [first, second] = findCrossedEdges(component, size).map(edge => measureEdgeContact(labels, component.label, edge, size));

    if (!first || !second) {
        return;
    }

    const length = Math.max(1, Math.hypot(second.x - first.x, second.y - first.y));

    const pixelCount = data.length;

    for (let pixel = 0; pixel < pixelCount; pixel += 1) {
        const x = pixel % size;
        const y = Math.floor(pixel / size);
        const distance = Math.abs((second.x - first.x) * (first.y - y) - (first.x - x) * (second.y - first.y)) / length;

        if (labels[pixel] === component.label && distance <= STROKE_HALF_WIDTH) {
            data[pixel] = 0;
        }
    }
};

export const stripCrossingStrokes = (crop: BinaryImageInterface) => {
    const labelled = labelComponents(crop);
    const { labels, components } = labelled;
    const crossingPieces = components.filter(component => findCrossedEdges(component, crop.width).length > 0);

    if (crossingPieces.length === 0) {
        return labelled;
    }

    const data = crop.data.slice();
    const isCrossingLabel = new Uint8Array(components.length + 1);

    for (const component of crossingPieces) {
        isCrossingLabel[component.label] = 1;
        eraseCrossingChord(data, labels, component, crop.width);
    }

    const stripped = labelComponents({ ...crop, data });
    const crossedEdges = new Set(crossingPieces.flatMap(component => findCrossedEdges(component, crop.width)));
    const isRemainder = [
        false,
        ...stripped.components.map(remainder => findTouchedEdges(remainder, crop.width).some(edge => crossedEdges.has(edge)))
    ];

    const pixelCount = data.length;

    for (let pixel = 0; pixel < pixelCount; pixel += 1) {
        if (isCrossingLabel[labels[pixel] ?? 0] === 1 && isRemainder[stripped.labels[pixel] ?? 0] === true) {
            data[pixel] = 0;
        }
    }

    return labelComponents({ ...crop, data });
};

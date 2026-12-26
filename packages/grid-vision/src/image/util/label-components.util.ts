import type { BinaryImageInterface } from '../interface/binary-image.interface';
import type { ConnectedComponentInterface } from '../interface/connected-component.interface';

interface InkRunsInterface {
    readonly starts: number[];
    readonly ends: number[];
    readonly rows: number[];
    readonly parents: number[];
}

const findRoot = (parents: number[], run: number): number => {
    let root = run;
    let parent = parents[run] ?? run;

    while (parent !== root) {
        const grandparent = parents[parent] ?? parent;

        parents[root] = grandparent;
        root = grandparent;
        parent = parents[root] ?? root;
    }

    return root;
};

const linkRuns = ({ starts, ends, parents }: InkRunsInterface, run: number, first: number, last: number): void => {
    const end = ends[run] ?? 0;

    for (let above = first; above < last && (starts[above] ?? 0) <= end; above += 1) {
        const aboveRoot = findRoot(parents, above);
        const root = findRoot(parents, run);

        if (aboveRoot < root) {
            parents[root] = aboveRoot;
        } else {
            parents[aboveRoot] = root;
        }
    }
};

const findRuns = ({ width, height, data }: BinaryImageInterface): InkRunsInterface => {
    const runs: InkRunsInterface = { starts: [], ends: [], rows: [], parents: [] };
    const { starts, ends, rows, parents } = runs;
    let count = 0;
    let previousFirst = 0;

    for (let y = 0; y < height; y += 1) {
        const offset = y * width;
        const rowFirst = count;
        let above = previousFirst;

        for (let x = 0; x < width; x += 1) {
            if (data[offset + x] === 1) {
                const start = x;

                while (x + 1 < width && data[offset + x + 1] === 1) {
                    x += 1;
                }

                while (above < rowFirst && (ends[above] ?? 0) < start) {
                    above += 1;
                }

                starts[count] = start;
                ends[count] = x + 1;
                rows[count] = y;
                parents[count] = count;
                linkRuns(runs, count, above, rowFirst);
                count += 1;
            }
        }

        previousFirst = rowFirst;
    }

    return runs;
};

export const labelComponents = (mask: BinaryImageInterface) => {
    const { width } = mask;
    const labels = new Int32Array(width * mask.height);
    const { starts, ends, rows, parents } = findRuns(mask);
    const components: { -readonly [Key in keyof ConnectedComponentInterface]: number }[] = [];
    const componentByRun: typeof components = [];

    for (let run = 0; run < starts.length; run += 1) {
        const parent = parents[run] ?? run;
        const start = starts[run] ?? 0;
        const end = ends[run] ?? 0;
        const y = rows[run] ?? 0;
        const component = (parent === run ? null : componentByRun[parent]) ?? {
            label: components.length + 1,
            area: 0,
            minX: start,
            maxX: end - 1,
            minY: y,
            maxY: y
        };
        const { label } = component;

        if (parent === run) {
            components.push(component);
        }

        componentByRun[run] = component;
        component.area += end - start;
        component.minX = start < component.minX ? start : component.minX;
        component.maxX = end - 1 > component.maxX ? end - 1 : component.maxX;
        component.maxY = y;

        for (let index = y * width + start; index < y * width + end; index += 1) {
            labels[index] = label;
        }
    }

    return { labels, components };
};

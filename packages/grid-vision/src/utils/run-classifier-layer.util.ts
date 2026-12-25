import { measureLayerOutputSize } from './measure-layer-output-size.util';

import type { ClassifierLayerInterface } from '../interfaces/classifier-layer.interface';
import type { ClassifierParametersInterface } from '../interfaces/classifier-parameters.interface';

const UNROLLED_CHANNEL_COUNT = 4;

interface ActiveInputsInterface {
    readonly offsets: Int32Array;
    readonly values: Float64Array;
}

// oxlint-disable-next-line max-statements -- Kernel window clipping keeps per-input cost low on Hermes
const collectActiveInputs = (
    { inSize, inChannels, kernel, stride, padding }: ClassifierLayerInterface,
    input: Float32Array,
    position: number,
    { offsets, values }: ActiveInputsInterface
): number => {
    const outSize = Math.floor((inSize + 2 * padding - kernel) / stride) + 1;
    const outColumn = position % outSize;
    const originX = outColumn * stride - padding;
    const originY = ((position - outColumn) / outSize) * stride - padding;
    const firstY = originY < 0 ? -originY : 0;
    const lastY = originY + kernel > inSize ? inSize - originY : kernel;
    const firstX = originX < 0 ? -originX : 0;
    const lastX = originX + kernel > inSize ? inSize - originX : kernel;
    let count = 0;

    for (let channel = 0; channel < inChannels; channel += 1) {
        for (let y = firstY; y < lastY; y += 1) {
            const row = (channel * inSize + originY + y) * inSize + originX;

            for (let x = firstX; x < lastX; x += 1) {
                const value = input[row + x];

                if (value !== 0) {
                    offsets[count] = (channel * kernel + y) * kernel + x;
                    values[count] = value;
                    count += 1;
                }
            }
        }
    }

    return count;
};

// oxlint-disable-next-line max-statements -- Unrolled channel loop keeps per-weight cost low on Hermes
const sumKernels = (layer: ClassifierLayerInterface, weights: ArrayLike<number>, input: Float32Array): Float64Array => {
    const { inChannels, outChannels, kernel } = layer;
    const outArea = measureLayerOutputSize(layer) ** 2;
    const channelWeightCount = inChannels * kernel * kernel;
    const active = { offsets: new Int32Array(channelWeightCount), values: new Float64Array(channelWeightCount) };
    const { offsets, values } = active;
    const sums = new Float64Array(outChannels * outArea);

    for (let position = 0; position < outArea; position += 1) {
        const count = collectActiveInputs(layer, input, position, active);
        let channel = 0;

        for (; channel + UNROLLED_CHANNEL_COUNT <= outChannels; channel += UNROLLED_CHANNEL_COUNT) {
            const firstWeight = channel * channelWeightCount;
            let first = 0;
            let second = 0;
            let third = 0;
            let fourth = 0;

            for (let entry = 0; entry < count; entry += 1) {
                const value = values[entry];
                let weight = firstWeight + offsets[entry];

                first += weights[weight] * value;
                weight += channelWeightCount;
                second += weights[weight] * value;
                weight += channelWeightCount;
                third += weights[weight] * value;
                weight += channelWeightCount;
                fourth += weights[weight] * value;
            }

            const sum = channel * outArea + position;

            sums[sum] = first;
            sums[sum + outArea] = second;
            sums[sum + 2 * outArea] = third;
            sums[sum + 3 * outArea] = fourth;
        }

        for (; channel < outChannels; channel += 1) {
            let total = 0;

            for (let entry = 0; entry < count; entry += 1) {
                total += weights[channel * channelWeightCount + offsets[entry]] * values[entry];
            }

            sums[channel * outArea + position] = total;
        }
    }

    return sums;
};

export const runClassifierLayer = (
    layer: ClassifierLayerInterface,
    { weights, weightScale, biases }: ClassifierParametersInterface,
    input: Float32Array,
    isRectified: boolean
): Float32Array => {
    const outArea = measureLayerOutputSize(layer) ** 2;
    const sums = sumKernels(layer, weights, input);
    const output = new Float32Array(sums.length);

    const { length } = output;

    for (let index = 0; index < length; index += 1) {
        const sum = biases[Math.floor(index / outArea)] + weightScale * sums[index];

        output[index] = isRectified && sum < 0 ? 0 : sum;
    }

    return output;
};

import type { ClassifierLayerInterface } from './classifier-layer.interface';

export interface ClassifierParametersInterface {
    readonly layer: ClassifierLayerInterface;
    readonly weights: ArrayLike<number>;
    readonly weightScale: number;
    readonly biases: ArrayLike<number>;
}

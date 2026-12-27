import type { ClassifierLayerInterface } from "../interface/classifier-layer.interface.ts";

export const measureLayerOutputSize = ({
  inSize,
  kernel,
  stride,
  padding,
}: ClassifierLayerInterface): number => Math.floor((inSize + 2 * padding - kernel) / stride) + 1;

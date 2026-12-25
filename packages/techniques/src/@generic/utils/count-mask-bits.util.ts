/* oxlint-disable no-bitwise -- clears the lowest set bit until the mask is empty */
export const countMaskBits = (mask: number): number => {
    let bitCount = 0;

    for (let remainingMask = mask; remainingMask !== 0; remainingMask &= remainingMask - 1) {
        bitCount += 1;
    }

    return bitCount;
};
/* oxlint-enable no-bitwise */

import { isDefined } from '@rnw-community/shared';

export const readAt = <T extends object | number | string>(list: ArrayLike<T>, index: number): T => {
    const item = list[index];

    if (!isDefined(item)) {
        throw new RangeError(`Nothing at index ${index}`);
    }

    return item;
};

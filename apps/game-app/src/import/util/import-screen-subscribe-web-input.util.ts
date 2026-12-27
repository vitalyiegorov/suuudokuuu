import { emptyFn } from '@rnw-community/shared';

import type { Dispatch, SetStateAction } from 'react';

export const importScreenSubscribeWebInput: (
    onSelectCell: Dispatch<SetStateAction<number | null>>,
    onInput: (value: number) => void
) => () => void = () => emptyFn;

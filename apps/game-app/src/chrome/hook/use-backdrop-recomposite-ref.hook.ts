import { useRef } from 'react';

import { emptyFn } from '@rnw-community/shared';

import { backdropRecompositeRef } from '../util/backdrop-recomposite-ref.util.ts';

export const useBackdropRecompositeRef = () => {
    const cleanupRef = useRef(emptyFn);

    return (node: unknown) => {
        cleanupRef.current();
        cleanupRef.current = backdropRecompositeRef(node);
    };
};

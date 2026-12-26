import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';

import { HomeHrefConstant } from '../../constants/home-href.constant.ts';

export const DismissToHome = () => {
    const router = useRouter();

    useFocusEffect(
        useCallback(() => {
            router.dismissTo(HomeHrefConstant);
        }, [router])
    );

    return null;
};

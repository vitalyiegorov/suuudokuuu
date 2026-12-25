import { useFocusEffect, useRouter } from 'expo-router';

import { HomeHrefConstant } from '../../constants/home-href.constant';

export const DismissToHome = () => {
    const router = useRouter();

    useFocusEffect(() => {
        router.dismissTo(HomeHrefConstant);
    });

    return null;
};

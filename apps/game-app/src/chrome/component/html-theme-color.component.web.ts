import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { isDefined } from '@rnw-community/shared';

interface Props {
    readonly color: string;
}

const getThemeColorMeta = () => {
    const tag = document.querySelector<HTMLMetaElement>(`meta[name='theme-color']`);

    if (!isDefined(tag)) {
        const meta = document.createElement('meta');
        meta.name = 'theme-color';
        meta.content = '';
        document.head.append(meta);

        return meta;
    }

    return tag;
};

export const HtmlThemeColor = ({ color }: Props) => {
    useFocusEffect(
        useCallback(() => {
            const rootDiv = document.querySelector<HTMLDivElement>('#root');
            if (isDefined(rootDiv)) {
                rootDiv.style.backgroundColor = color;
            }
            document.body.style.backgroundColor = color;
            getThemeColorMeta().setAttribute('content', color);
        }, [color])
    );

    return null;
};

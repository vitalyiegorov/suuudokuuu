import { Pressable } from 'react-native';

import { BlackText } from '../../../../@generic/components/black-text/black-text.tsx';

import type { HomeScreenOptionCardInterface } from '../interface/home-screen-option-card.interface.ts';

interface Props {
    readonly option: HomeScreenOptionCardInterface;
}

export const HomeScreenOptionCard = ({ option }: Props) => (
    <Pressable onPress={option.onPress} style={option.cardStyles} testID={option.testID}>
        <BlackText adjustsFontSizeToFit numberOfLines={1} style={option.titleStyles}>
            {option.title}
        </BlackText>
        <BlackText adjustsFontSizeToFit numberOfLines={1} style={option.descriptionStyles}>
            {option.description}
        </BlackText>
    </Pressable>
);

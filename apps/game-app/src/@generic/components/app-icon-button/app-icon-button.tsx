import { AppLinkButton } from '../app-link-button/app-link-button.tsx';

import { AppIconButtonStyles as styles } from './app-icon-button.styles.ts';

import type { ComponentProps } from 'react';

interface Props extends ComponentProps<typeof AppLinkButton> {}

export const AppIconButton = ({ style, ...props }: Props) => {
    const buttonStyles = [styles.button, style];

    return <AppLinkButton style={buttonStyles} {...props} />;
};

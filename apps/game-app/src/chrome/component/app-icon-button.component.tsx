import { AppIconButtonStyles as styles } from '../style/app-icon-button.style.ts';

import { AppLinkButton } from './app-link-button.component.tsx';

import type { ComponentProps } from 'react';

interface Props extends ComponentProps<typeof AppLinkButton> {}

export const AppIconButton = ({ style, ...props }: Props) => {
    const buttonStyles = [styles.button, style];

    return <AppLinkButton style={buttonStyles} {...props} />;
};

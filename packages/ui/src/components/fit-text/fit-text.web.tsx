import { useLayoutEffect, useRef } from 'react';
import { Text, type TextInstance, type TextProps } from 'react-native';

import { emptyFn } from '@rnw-community/shared';

const FitTextMaxPasses = 3;
const FitTextDefaultMinimumScale = 0.5;
const FitTextRoundingAllowance = 0.99;

const fitText = (element: HTMLElement, inlineFontSize: string, minimumFontScale: number) => {
    element.style.fontSize = inlineFontSize;

    const range = document.createRange();
    range.selectNodeContents(element);

    const baseFontSize = Number.parseFloat(window.getComputedStyle(element).fontSize);
    let scale = 1;

    for (let pass = 0; pass < FitTextMaxPasses && scale > minimumFontScale; pass += 1) {
        const widthRatio = element.getBoundingClientRect().width / range.getBoundingClientRect().width;

        if (!(widthRatio < 1)) {
            return;
        }

        scale = Math.max(minimumFontScale, scale * widthRatio * FitTextRoundingAllowance);
        element.style.fontSize = `${baseFontSize * scale}px`;
    }
};

interface Props extends Omit<TextProps, 'ref'> {}

export const FitText = (props: Props) => {
    const { adjustsFontSizeToFit, children, minimumFontScale, numberOfLines } = props;
    const textRef = useRef<TextInstance>(null);
    const isFitted = adjustsFontSizeToFit === true && numberOfLines === 1;

    useLayoutEffect(() => {
        const element: unknown = textRef.current;

        if (!isFitted || !(element instanceof HTMLElement) || element.parentElement === null) {
            return emptyFn;
        }

        const inlineFontSize = element.style.fontSize;
        const handleResize = () => {
            fitText(element, inlineFontSize, minimumFontScale ?? FitTextDefaultMinimumScale);
        };
        const resizeObserver = new ResizeObserver(handleResize);

        handleResize();
        resizeObserver.observe(element.parentElement);
        document.fonts.addEventListener('loadingdone', handleResize);

        return () => {
            resizeObserver.disconnect();
            document.fonts.removeEventListener('loadingdone', handleResize);
            element.style.fontSize = inlineFontSize;
        };
    }, [children, isFitted, minimumFontScale]);

    return <Text {...props} ref={textRef} />;
};

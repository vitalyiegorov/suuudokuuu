import { isDefined, isNotEmptyString } from '@rnw-community/shared';

export const importScreenSubscribeWebPaste = (onPaste: (text: string) => void, onPasteImage: (uri: string) => void) => {
    const imageUris = new Set<string>();
    const handlePaste = (event: ClipboardEvent) => {
        const file = event.clipboardData?.files[0];
        if (isDefined(file) && file.type.startsWith('image/')) {
            event.preventDefault();
            const uri = window.URL.createObjectURL(file);
            imageUris.add(uri);
            onPasteImage(uri);

            return;
        }
        const text = event.clipboardData?.getData('text/plain') ?? '';

        if (isNotEmptyString(text)) {
            event.preventDefault();
            onPaste(text);
        }
    };

    document.addEventListener('paste', handlePaste);

    return () => {
        imageUris.forEach(uri => window.URL.revokeObjectURL(uri));
        document.removeEventListener('paste', handlePaste);
    };
};

import { StyleSheet } from 'react-native-unistyles';

const HeaderBackButtonSize = 44;
const HeaderBackButtonGlyphOpticalInset = 12;

export const HeaderBackButtonStyles = StyleSheet.create(() => ({
    container: {
        alignItems: 'flex-start',
        height: HeaderBackButtonSize,
        justifyContent: 'center',
        marginStart: -HeaderBackButtonGlyphOpticalInset,
        transform: [{ translateY: 2 }],
        width: HeaderBackButtonSize,
        _web: {
            cursor: 'pointer',
            _hover: {
                opacity: 0.85
            }
        }
    }
}));

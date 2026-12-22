import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { SpacingConstant } from '@suuudokuuu/ui/theme';
import { StyleSheet } from 'react-native-unistyles';

const SheetPanelMaxWidth = 640;
const SheetPanelRadius = 24;
const SheetTopInset = 13;
const SheetCloseSize = 44;
const SheetCloseTop = 26;
const SheetBackdropLight = 'rgba(0, 0, 0, 0.4)';
const SheetBackdropDark = 'rgba(0, 0, 0, 0.5)';

const isFloatingSheet = (screenWidth: number): boolean => screenWidth >= SheetPanelMaxWidth + SpacingConstant.xxl * 2;

export const SheetFrameStyles = StyleSheet.create((theme, rt) => ({
    backdrop: (colorScheme: ColorSchemaEnum) => ({
        ...StyleSheet.absoluteFill,
        backgroundColor: colorScheme === ColorSchemaEnum.Dark ? SheetBackdropDark : SheetBackdropLight
    }),
    close: {
        alignItems: 'center',
        borderRadius: theme.radius.pill,
        end: theme.spacing.sm,
        height: SheetCloseSize,
        justifyContent: 'center',
        position: 'absolute',
        top: SheetCloseTop,
        width: SheetCloseSize,
        _web: {
            cursor: 'pointer',
            _hover: {
                opacity: 0.6
            }
        }
    },
    panel: {
        alignSelf: 'center',
        borderBottomLeftRadius: isFloatingSheet(rt.screen.width) ? SheetPanelRadius : 0,
        borderBottomRightRadius: isFloatingSheet(rt.screen.width) ? SheetPanelRadius : 0,
        borderTopLeftRadius: SheetPanelRadius,
        borderTopRightRadius: SheetPanelRadius,
        maxWidth: SheetPanelMaxWidth,
        outlineColor: theme.colors.surface.border,
        outlineStyle: 'solid',
        outlineWidth: 1,
        overflow: 'hidden',
        paddingTop: SheetTopInset,
        width: '100%'
    },
    root: {
        flex: 1,
        height: '100%',
        justifyContent: isFloatingSheet(rt.screen.width) ? 'center' : 'flex-end'
    }
}));

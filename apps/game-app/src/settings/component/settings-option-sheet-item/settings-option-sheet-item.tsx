import { SettingsOptionSheetRow } from '../settings-option-sheet-row/settings-option-sheet-row.tsx';
import { SettingsOptionSheetStyles as styles } from '../settings-option-sheet/settings-option-sheet.styles.ts';
import { SettingsRowFrame } from '../settings-row-frame/settings-row-frame.tsx';

interface Props {
    readonly description?: string | undefined;
    readonly hasDivider: boolean;
    readonly isSelected: boolean;
    readonly label: string;
    readonly onPress: () => void;
    readonly testID?: string | undefined;
}

export const SettingsOptionSheetItem = ({ description, hasDivider, isSelected, label, onPress, testID }: Props) => (
    <SettingsRowFrame dividerStyle={styles.divider} hasDivider={hasDivider} itemStyle={styles.item}>
        <SettingsOptionSheetRow description={description} isSelected={isSelected} label={label} onPress={onPress} testID={testID} />
    </SettingsRowFrame>
);

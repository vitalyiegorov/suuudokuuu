import { SettingsOptionSheetStyles as styles } from '../style/settings-option-sheet.style.ts';

import { SettingsOptionSheetRow } from './settings-option-sheet-row.component.tsx';
import { SettingsRowFrame } from './settings-row-frame.component.tsx';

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

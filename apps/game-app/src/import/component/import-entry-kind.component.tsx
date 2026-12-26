import { useLingui } from '@lingui/react/macro';
import { View } from 'react-native';

import { ImportScreenSelectors } from '../enum/import-screen-selectors.enum.ts';
import { ImportEntryKindStyles as styles } from '../style/import-entry-kind.style.ts';

import { ImportEntryKindSegment } from './import-entry-kind-segment.component.tsx';

interface Props {
    readonly isEntry: boolean;
    readonly onToggle: () => void;
}

export const ImportEntryKind = ({ isEntry, onToggle }: Props) => {
    const { t } = useLingui();
    const clueTestId = isEntry ? ImportScreenSelectors.EntryToggleButton : ImportScreenSelectors.EntryActiveButton;
    const entryTestId = isEntry ? ImportScreenSelectors.EntryActiveButton : ImportScreenSelectors.EntryToggleButton;

    return (
        <View accessibilityLabel={t`Selected digit`} accessibilityRole="radiogroup" style={styles.container}>
            <View pointerEvents="none" style={styles.track} />
            <ImportEntryKindSegment isChecked={!isEntry} onPress={onToggle} testID={clueTestId} text={t`Given`} />
            <ImportEntryKindSegment isChecked={isEntry} onPress={onToggle} testID={entryTestId} text={t`Filled in`} />
        </View>
    );
};

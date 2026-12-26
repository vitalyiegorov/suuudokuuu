import { PageHead } from '../../@generic/components/page-head/page-head.tsx';
import { SettingsOptionSheetScreen } from '../../screens/components/settings-option-sheet-screen/settings-option-sheet.screen.tsx';

export default function SettingsOptionSheetPage() {
    return (
        <>
            <PageHead isNoIndex />

            <SettingsOptionSheetScreen />
        </>
    );
}

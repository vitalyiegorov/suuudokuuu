import { PageHead } from '../../chrome/component/page-head.component.tsx';
import { SettingsOptionSheetScreen } from '../../setting/screen/settings-option-sheet.screen.tsx';

export default function SettingsOptionSheetPage() {
    return (
        <>
            <PageHead isNoIndex />

            <SettingsOptionSheetScreen />
        </>
    );
}

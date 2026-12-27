import { useLingui } from '@lingui/react/macro';

import { PageHead } from '../../../chrome/component/page-head.component.tsx';
import { SettingsPageContent } from '../../../setting/component/settings-page-content.component.tsx';

export default function SettingsPage() {
    const { t } = useLingui();
    const description = t`Customize your Sudoku experience: themes, difficulty, and gameplay preferences.`;

    return (
        <>
            <PageHead description={description} title={t`Settings — Suuudokuuu`} />

            <SettingsPageContent />
        </>
    );
}

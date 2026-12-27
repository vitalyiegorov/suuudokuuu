import { useLingui } from '@lingui/react/macro';
import * as Option from 'effect/Option';
import * as Schema from 'effect/Schema';
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { getBrand } from '../../@generic/util/get-brand.util.ts';
import { getDifficultyMessage } from '../../@generic/util/get-difficulty-message.util.ts';
import { getMistakesTypeText } from '../../@generic/util/get-mistakes-type-text.util.ts';
import { ChallengeModeSwitch } from '../../challenge/component/challenge-mode-switch.component.tsx';
import { CollapsibleChromePage } from '../../chrome/component/collapsible-chrome-page.component.tsx';
import { ScreenChromeWashAlphaContext } from '../../chrome/context/screen-chrome-wash-alpha.context.ts';
import { useCurrentRunValue } from '../../game/hook/use-current-run-value.hook.ts';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { updateSettings } from '../../preference/util/update-settings.util.ts';
import { DifficultyComplexityPreview } from '../component/difficulty-complexity-preview.component.tsx';
import { DifficultyComplexitySlider } from '../component/difficulty-complexity-slider.component.tsx';
import { HomeScreenBestRun } from '../component/home-screen-best-run.component.tsx';
import { HomeScreenContinueRow } from '../component/home-screen-continue-row.component.tsx';
import { HomeScreenIntentSpotlight } from '../component/home-screen-intent-spotlight.component.tsx';
import { HomeScreenMistakes } from '../component/home-screen-mistakes.component.tsx';
import { HomeScreenPlayActions } from '../component/home-screen-play-actions.component.tsx';
import { HomeScreenSectionHeader } from '../component/home-screen-section-header.component.tsx';
import { SupportUkrainePill } from '../component/support-ukraine-pill.component.tsx';
import { HomeScreenSelectorsEnum } from '../enum/home-screen-selectors.enum.ts';
import { StoreIntentSchema } from '../schema/store-intent.schema.ts';
import { HomeScreenStyles as styles } from '../style/home-screen.style.ts';

import type { DifficultyEnum } from '@suuudokuuu/generator';

export const HomeScreen = () => {
    const { t } = useLingui();
    const params = useLocalSearchParams<{ intent?: string | string[]; intentVisit?: string | string[] }>();
    const isGameStarted = useCurrentRunValue(currentRun => isNotEmptyString(currentRun.sudokuString));
    const { lastGameChallengeMode: isChallengeMode, lastGameDifficulty: difficulty, lastGameMaxMistakes: maxMistakes } = useSettings();

    const intent = Option.getOrUndefined(Schema.decodeUnknownOption(StoreIntentSchema)(params.intent));
    const hasStoreIntent = isDefined(intent);
    const pageKey = isNotEmptyString(params.intentVisit) ? params.intentVisit : 'home';
    const difficultyLabel = t(getDifficultyMessage(difficulty));
    const mistakesTitle = t(getMistakesTypeText(maxMistakes));
    const challengeSummarySuffix = isChallengeMode ? ` · ${t`Challenge`}` : '';
    const contentStackStyles = hasStoreIntent ? [styles.contentStack, styles.intentContentStack] : styles.contentStack;
    const playActions = <HomeScreenPlayActions setupSummary={`${difficultyLabel} · ${mistakesTitle}${challengeSummarySuffix}`} />;

    const handleDifficultyChange = (newDifficulty: DifficultyEnum) => void updateSettings({ lastGameDifficulty: newDifficulty });

    return (
        <ScreenChromeWashAlphaContext value={1}>
            <CollapsibleChromePage
                contentContainerStyle={contentStackStyles}
                key={pageKey}
                testID={HomeScreenSelectorsEnum.Root}
                title={getBrand().appName}
                trailing={<SupportUkrainePill />}
            >
                {isGameStarted ? <HomeScreenContinueRow /> : null}
                <HomeScreenBestRun />

                <View style={styles.setupSection}>
                    {hasStoreIntent ? (
                        <>
                            <HomeScreenIntentSpotlight difficultyLabel={difficultyLabel} intent={intent} mistakesTitle={mistakesTitle} />
                            {playActions}
                        </>
                    ) : null}

                    <HomeScreenSectionHeader>
                        <ChallengeModeSwitch />
                    </HomeScreenSectionHeader>

                    <DifficultyComplexitySlider difficulty={difficulty} onChange={handleDifficultyChange} />
                    <HomeScreenMistakes />

                    {hasStoreIntent ? null : (
                        <>
                            <DifficultyComplexityPreview
                                difficulty={difficulty}
                                difficultyLabel={difficultyLabel}
                                isChallengeMode={isChallengeMode}
                                maxMistakes={maxMistakes}
                            />
                            {playActions}
                        </>
                    )}
                </View>
            </CollapsibleChromePage>
        </ScreenChromeWashAlphaContext>
    );
};

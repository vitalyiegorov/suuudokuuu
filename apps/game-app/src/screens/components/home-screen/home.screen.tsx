import { Trans, useLingui } from '@lingui/react/macro';
import { getSudokuProgress } from '@suuudokuuu/progress';
import * as Option from 'effect/Option';
import * as Schema from 'effect/Schema';
import { useLocalSearchParams } from 'expo-router';
import { use } from 'react';
import { View } from 'react-native';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { CollapsibleChromePage } from '../../../@generic/components/collapsible-chrome-page/collapsible-chrome-page.tsx';
import { ScreenChromeWashAlphaContext } from '../../../@generic/components/screen-chrome-theme-provider/context/screen-chrome-wash-alpha.context.ts';
import { SupportUkrainePill } from '../../../@generic/components/support-ukraine-pill/support-ukraine-pill.tsx';
import { useTimerText } from '../../../@generic/hooks/use-timer-text.hook.ts';
import { getBrand } from '../../../@generic/utils/get-brand.util.ts';
import { getDifficultyMessage } from '../../../@generic/utils/get-difficulty-message.util.ts';
import { ChallengeModeSwitch } from '../../../challenge/components/challenge-mode-switch/challenge-mode-switch.tsx';
import {
    DifficultyComplexitySliderDifficulties,
    DifficultyComplexitySliderInitialIndex
} from '../../../game/components/difficulty-complexity-slider/constant/difficulty-complexity-slider.constant.ts';
import { DifficultyComplexityPreview } from '../../../game/components/difficulty-complexity-slider/difficulty-complexity-preview/difficulty-complexity-preview.tsx';
import { DifficultyComplexitySlider } from '../../../game/components/difficulty-complexity-slider/difficulty-complexity-slider.tsx';
import { GameContext } from '../../../game/context/game.context.tsx';
import { useConfirmRunReplacement } from '../../../game/hooks/use-confirm-run-replacement.hook.ts';
import { useCurrentRun } from '../../../game/query/use-current-run.query.ts';
import { useElapsedTime } from '../../../game/query/use-elapsed-time.query.ts';
import { useDifficultyStats } from '../../../history/query/use-difficulty-stats.query.ts';
import { RelaxedMaxMistakesConstant } from '../../../settings/constant/max-mistakes.constant.ts';
import { useSettings } from '../../../settings/query/use-settings.query.ts';
import { updateSettings } from '../../../settings/utils/update-settings.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { StoreIntentSchema } from '../../schema/store-intent.schema.ts';

import { HomeScreenBestRun } from './home-screen-best-run/home-screen-best-run.tsx';
import { HomeScreenContinueRow } from './home-screen-continue-row/home-screen-continue-row.tsx';
import { HomeScreenIntentSpotlight } from './home-screen-intent-spotlight/home-screen-intent-spotlight.tsx';
import { HomeScreenOptionCard } from './home-screen-option-card/home-screen-option-card.tsx';
import { homeScreenOptionCardGetColors } from './home-screen-option-card/utils/home-screen-option-card-get-colors.util.ts';
import { HomeScreenPlayActions } from './home-screen-play-actions/home-screen-play-actions.tsx';
import { HomeScreenSectionHeader } from './home-screen-section-header/home-screen-section-header.tsx';
import { HomeScreenSelectors } from './home-screen.selectors.ts';
import { HomeScreenStyles as styles } from './home-screen.styles.ts';
import { type HomeScreenOptionCardInterface } from './interface/home-screen-option-card.interface.ts';
import { homeScreenGetDifficultyDescription } from './utils/home-screen-get-difficulty-description.util.ts';

import type { DifficultyEnum } from '@suuudokuuu/generator';

// oxlint-disable-next-line max-lines-per-function
export const HomeScreen = () => {
    const { createFromSettings, isCreatingGame } = use(GameContext);
    const { theme } = use(ThemeContext);
    const { t } = useLingui();
    const params = useLocalSearchParams<{ intent?: string | string[]; intentVisit?: string | string[] }>();
    const intent = Option.getOrUndefined(Schema.decodeUnknownOption(StoreIntentSchema)(params.intent));
    const hasStoreIntent = isDefined(intent);
    const pageKey = isNotEmptyString(params.intentVisit) ? params.intentVisit : 'home';
    const { bestScore, bestTime } = useDifficultyStats().reduce((best, stats) => (stats.bestScore > best.bestScore ? stats : best), {
        bestScore: 0,
        bestTime: 0
    });
    const currentElapsedTime = useElapsedTime();
    const confirmRunReplacement = useConfirmRunReplacement();
    const currentRun = useCurrentRun();
    const { lastGameChallengeMode: isChallengeMode, lastGameDifficulty: difficulty, lastGameMaxMistakes: maxMistakes } = useSettings();
    const isGameStarted = isNotEmptyString(currentRun.sudokuString);
    const handleDifficultyChange = (newDifficulty: DifficultyEnum) => void updateSettings({ lastGameDifficulty: newDifficulty });
    const handleMaxMistakes = (newMaxMistakes: number) => () => void updateSettings({ lastGameMaxMistakes: newMaxMistakes });
    const handleStart = () => confirmRunReplacement(createFromSettings);

    const standardMistakesOption = {
        description: t`Three mistakes`,
        maxMistakes: 3,
        title: t`Standard`
    };
    const mistakeOptions = [
        {
            description: t`No limit`,
            maxMistakes: RelaxedMaxMistakesConstant,
            title: t`Relaxed`
        },
        standardMistakesOption,
        {
            description: t`Zero mistakes`,
            maxMistakes: 0,
            title: t`Hardcore`
        }
    ];
    const selectedMistakesOption = mistakeOptions.find(option => option.maxMistakes === maxMistakes) ?? standardMistakesOption;
    const selectedDifficultyIndexFromSettings = DifficultyComplexitySliderDifficulties.indexOf(difficulty);
    const selectedDifficultyIndex =
        selectedDifficultyIndexFromSettings === -1 ? DifficultyComplexitySliderInitialIndex : selectedDifficultyIndexFromSettings;
    const selectedDifficulty = DifficultyComplexitySliderDifficulties[selectedDifficultyIndex] ?? difficulty;
    const selectedDifficultyLabel = t(getDifficultyMessage(difficulty));
    const selectedDifficultyDescription = t(homeScreenGetDifficultyDescription(selectedDifficulty));
    const challengeSummarySuffix = isChallengeMode ? ` · ${t`Challenge`}` : '';
    const setupSummary = `${selectedDifficultyLabel} · ${selectedMistakesOption.title}${challengeSummarySuffix}`;
    const currentElapsedTimeText = useTimerText(currentElapsedTime);
    const currentProgressText = `${getSudokuProgress(currentRun).percent}%`;
    const startButtonText = isGameStarted ? t`Start new puzzle` : t`Start puzzle`;
    const startButtonVariant = isGameStarted ? 'ghost' : 'primary';
    const bestRun = bestScore > 0 ? <HomeScreenBestRun bestScore={bestScore} bestTime={bestTime} /> : null;
    const contentStackStyles = hasStoreIntent ? [styles.contentStack, styles.intentContentStack] : styles.contentStack;
    const playActions = (
        <HomeScreenPlayActions
            difficulty={difficulty}
            isLoading={isCreatingGame}
            onStart={handleStart}
            startButtonSubtitle={setupSummary}
            startButtonText={startButtonText}
            startButtonVariant={startButtonVariant}
        />
    );
    const intentIntroduction = hasStoreIntent ? (
        <>
            <HomeScreenIntentSpotlight
                difficultyLabel={selectedDifficultyLabel}
                intent={intent}
                mistakesTitle={selectedMistakesOption.title}
            />
            {playActions}
        </>
    ) : null;
    const mistakeCards: HomeScreenOptionCardInterface[] = mistakeOptions.map(option => {
        const isSelected = option.maxMistakes === maxMistakes;
        const optionColors = homeScreenOptionCardGetColors(theme, isSelected);
        const optionColorStyles = { backgroundColor: optionColors.backgroundColor, borderColor: optionColors.borderColor };
        const titleStyles = [styles.optionTitle, { color: optionColors.titleColor }];
        const descriptionStyles = [styles.optionDescription, { color: optionColors.descriptionColor }];

        return {
            cardStyles: [styles.optionCard, optionColorStyles, styles.mistakeOptionCard],
            description: option.description,
            descriptionStyles,
            key: option.maxMistakes,
            onPress: handleMaxMistakes(option.maxMistakes),
            testID: `${HomeScreenSelectors.MistakeOption}.${option.maxMistakes}`,
            title: option.title,
            titleStyles
        };
    });

    return (
        <ScreenChromeWashAlphaContext value={1}>
            <CollapsibleChromePage
                contentContainerStyle={contentStackStyles}
                key={pageKey}
                testID={HomeScreenSelectors.Root}
                title={getBrand().appName}
                trailing={<SupportUkrainePill />}
            >
                {isGameStarted ? (
                    <HomeScreenContinueRow currentElapsedTimeText={currentElapsedTimeText} currentProgressText={currentProgressText} />
                ) : (
                    bestRun
                )}

                <View style={styles.setupSection}>
                    {intentIntroduction}

                    <HomeScreenSectionHeader>
                        <ChallengeModeSwitch />
                    </HomeScreenSectionHeader>

                    <DifficultyComplexitySlider difficulty={difficulty} onChange={handleDifficultyChange} />

                    <View style={styles.fieldGroup}>
                        <BlackText style={styles.fieldLabel}>
                            <Trans>Mistakes</Trans>
                        </BlackText>

                        <View style={styles.mistakeGrid}>
                            {mistakeCards.map(option => (
                                <HomeScreenOptionCard key={option.key} option={option} />
                            ))}
                        </View>
                    </View>

                    {hasStoreIntent ? null : (
                        <>
                            <DifficultyComplexityPreview
                                isChallengeMode={isChallengeMode}
                                maxMistakes={maxMistakes}
                                selectedDifficultyDescription={selectedDifficultyDescription}
                                selectedDifficultyLabel={selectedDifficultyLabel}
                                selectedIndex={selectedDifficultyIndex}
                            />
                            {playActions}
                        </>
                    )}
                </View>
            </CollapsibleChromePage>
        </ScreenChromeWashAlphaContext>
    );
};

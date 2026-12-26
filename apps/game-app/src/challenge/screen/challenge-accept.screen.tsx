import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import LucideSwords from 'lucide-react-native/icons/swords';
import LucideX from 'lucide-react-native/icons/x';
import { use } from 'react';
import { Text, View } from 'react-native';

import { HomeHrefConstant } from '../../@generic/constant/home-href.constant.ts';
import { useTimerText } from '../../@generic/hook/use-timer-text.hook.ts';
import { getDifficultyMessage } from '../../@generic/util/get-difficulty-message.util.ts';
import { getLevelRatingText } from '../../@generic/util/get-level-rating-text.util.ts';
import { getMistakesTypeText } from '../../@generic/util/get-mistakes-type-text.util.ts';
import { AppLinkButton } from '../../chrome/component/app-link-button.component.tsx';
import { ChromeScrollPage } from '../../chrome/component/chrome-scroll-page.component.tsx';
import { GlassIconButton } from '../../chrome/component/glass-icon-button.component.tsx';
import { Header } from '../../chrome/component/header.component.tsx';
import { ScreenActionBar } from '../../chrome/component/screen-action-bar.component.tsx';
import { decodeSharedGameState } from '../../game/util/decode-shared-game-state.util.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ChallengeAcceptTimeBlock } from '../component/challenge-accept-time-block.component.tsx';
import { ChallengeRivalChip } from '../component/challenge-rival-chip.component.tsx';
import { ChallengeRunStats } from '../component/challenge-run-stats.component.tsx';
import { ChallengeTechniquePreview } from '../component/challenge-technique-preview.component.tsx';
import { ChallengeMaxTechniqueTilesConstant } from '../constant/challenge-max-technique-tiles.constant.ts';
import { ChallengeAcceptScreenSelectorsEnum } from '../enum/challenge-accept-screen-selectors.enum.ts';
import { ChallengeAcceptScreenStyles as styles } from '../style/challenge-accept-screen.style.ts';
import { getChallengeRivalRunSummary } from '../util/get-challenge-rival-run-summary.util.ts';
import { getChallengeTechniqueSummary } from '../util/get-challenge-technique-summary.util.ts';

const MEDALLION_ICON_SIZE = 40;

interface Props {
    readonly opponentTotalTime: number;
    readonly challengeState: string;
    readonly isLoading: boolean;
    readonly onAccept: () => void;
}

export const ChallengeAcceptScreen = ({ opponentTotalTime, challengeState, isLoading, onAccept }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);
    const opponentTotalTimeText = useTimerText(opponentTotalTime);

    const rivalGameState = decodeSharedGameState(challengeState).gameState;
    const rivalSummary = getChallengeRivalRunSummary(challengeState, opponentTotalTime);
    const { awayRanges, techniqueEvents } = rivalSummary;
    const difficultyText = t(getDifficultyMessage(rivalGameState.difficulty));
    const levelText = getLevelRatingText(difficultyText, rivalGameState.rating, rivalGameState.isRatingCeiling);
    const mistakesText = t(getMistakesTypeText(rivalGameState.maxMistakes));
    const chipText = `${t`Rival challenged you`} · ${levelText} · ${mistakesText}`;
    const arsenalCardCount = Math.min(getChallengeTechniqueSummary(techniqueEvents).length, ChallengeMaxTechniqueTilesConstant);
    const arsenalTagText = t({ message: plural(arsenalCardCount, { one: '# technique', other: '# techniques' }) });

    const medallionStyle = [styles.medallion, { backgroundColor: theme.colors.ink }];
    const arsenalLabelStyle = [styles.arsenalLabel, { color: theme.colors.text.hint }];
    const arsenalTagStyle = [styles.arsenalTag, { color: theme.colors.text.hint }];

    const maybeLaterButton = (
        <GlassIconButton
            accessibilityLabel={t`Maybe later`}
            href={HomeHrefConstant}
            testID={ChallengeAcceptScreenSelectorsEnum.MaybeLaterButton}
        >
            <LucideX color={theme.colors.surface.raisedText} />
        </GlassIconButton>
    );

    const footer = (
        <ScreenActionBar right={maybeLaterButton}>
            <AppLinkButton
                isLoading={isLoading}
                onPress={onAccept}
                testID={ChallengeAcceptScreenSelectorsEnum.AcceptButton}
                text={t`Accept challenge`}
            />
        </ScreenActionBar>
    );

    return (
        <ChromeScrollPage footer={footer} testID={ChallengeAcceptScreenSelectorsEnum.Root}>
            <View style={styles.content}>
                <View style={medallionStyle}>
                    <LucideSwords color={theme.colors.inkText} size={MEDALLION_ICON_SIZE} strokeWidth={1.9} />
                </View>

                <Header maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={styles.title} text={t`Accept challenge?`} />

                <ChallengeRivalChip chipText={chipText} />

                <ChallengeAcceptTimeBlock opponentTotalTimeText={opponentTotalTimeText} />

                <View style={styles.timelineWrap} testID={ChallengeAcceptScreenSelectorsEnum.Timeline}>
                    <ChallengeTechniquePreview awayRanges={awayRanges} events={techniqueEvents} totalTime={opponentTotalTime} />
                </View>

                <View style={styles.arsenalHeader}>
                    <Text maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={arsenalLabelStyle}>
                        {t`Rival's arsenal`}
                    </Text>
                    <Text maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={arsenalTagStyle}>
                        {arsenalTagText}
                    </Text>
                </View>

                <ChallengeRunStats summary={rivalSummary} />
            </View>
        </ChromeScrollPage>
    );
};

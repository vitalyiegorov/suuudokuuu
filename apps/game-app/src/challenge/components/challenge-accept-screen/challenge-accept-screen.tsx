import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import LucideSwords from 'lucide-react-native/icons/swords';
import LucideX from 'lucide-react-native/icons/x';
import { use } from 'react';
import { Text, View } from 'react-native';

import { AppLinkButton } from '../../../@generic/components/app-link-button/app-link-button.tsx';
import { ChromeScrollPage } from '../../../@generic/components/chrome-scroll-page/chrome-scroll-page.tsx';
import { GlassIconButton } from '../../../@generic/components/glass-icon-button/glass-icon-button.tsx';
import { Header } from '../../../@generic/components/header/header.tsx';
import { ScreenActionBar } from '../../../@generic/components/screen-action-bar/screen-action-bar.tsx';
import { HomeHrefConstant } from '../../../@generic/constants/home-href.constant.ts';
import { useTimerText } from '../../../@generic/hooks/use-timer-text.hook.ts';
import { getDifficultyMessage } from '../../../@generic/utils/get-difficulty-message.util.ts';
import { getLevelRatingText } from '../../../@generic/utils/get-level-rating-text.util.ts';
import { getMistakesTypeText } from '../../../@generic/utils/get-mistakes-type-text.util.ts';
import { decodeSharedGameState } from '../../../game/utils/decode-shared-game-state.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { MAX_TECHNIQUE_TILES } from '../../constants/challenge-run-stats.constant.ts';
import { getChallengeRivalRunSummary } from '../../utils/get-challenge-rival-run-summary.util.ts';
import { getChallengeTechniqueSummary } from '../../utils/get-challenge-technique-summary.util.ts';
import { ChallengeAcceptTimeBlock } from '../challenge-accept-time-block/challenge-accept-time-block.tsx';
import { ChallengeRivalChip } from '../challenge-rival-chip/challenge-rival-chip.tsx';
import { ChallengeRunStats } from '../challenge-run-stats/challenge-run-stats.tsx';
import { ChallengeTechniquePreview } from '../challenge-technique-preview/challenge-technique-preview.tsx';

import { ChallengeAcceptScreenSelectors } from './challenge-accept-screen.selectors.ts';
import { ChallengeAcceptScreenStyles as styles } from './challenge-accept-screen.styles.ts';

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
    const arsenalCardCount = Math.min(getChallengeTechniqueSummary(techniqueEvents).length, MAX_TECHNIQUE_TILES);
    const arsenalTagText = t({ message: plural(arsenalCardCount, { one: '# technique', other: '# techniques' }) });

    const medallionStyle = [styles.medallion, { backgroundColor: theme.colors.ink }];
    const arsenalLabelStyle = [styles.arsenalLabel, { color: theme.colors.text.hint }];
    const arsenalTagStyle = [styles.arsenalTag, { color: theme.colors.text.hint }];

    const maybeLaterButton = (
        <GlassIconButton
            accessibilityLabel={t`Maybe later`}
            href={HomeHrefConstant}
            testID={ChallengeAcceptScreenSelectors.MaybeLaterButton}
        >
            <LucideX color={theme.colors.surface.raisedText} />
        </GlassIconButton>
    );

    const footer = (
        <ScreenActionBar right={maybeLaterButton}>
            <AppLinkButton
                isLoading={isLoading}
                onPress={onAccept}
                testID={ChallengeAcceptScreenSelectors.AcceptButton}
                text={t`Accept challenge`}
            />
        </ScreenActionBar>
    );

    return (
        <ChromeScrollPage footer={footer} testID={ChallengeAcceptScreenSelectors.Root}>
            <View style={styles.content}>
                <View style={medallionStyle}>
                    <LucideSwords color={theme.colors.inkText} size={MEDALLION_ICON_SIZE} strokeWidth={1.9} />
                </View>

                <Header maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={styles.title} text={t`Accept challenge?`} />

                <ChallengeRivalChip chipText={chipText} />

                <ChallengeAcceptTimeBlock opponentTotalTimeText={opponentTotalTimeText} />

                <View style={styles.timelineWrap} testID={ChallengeAcceptScreenSelectors.Timeline}>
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

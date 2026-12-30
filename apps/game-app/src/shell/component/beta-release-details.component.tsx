import { Trans, useLingui } from "@lingui/react/macro";
import { AppButton, AppCard, AppText } from "@suuudokuuu/ui";
import LucideExternalLink from "lucide-react-native/icons/external-link";
import { Alert, View } from "react-native";

import { BetaScreenSelectorsEnum } from "../enum/beta-screen-selectors.enum.ts";
import { BetaReleaseDetailsStyles as styles } from "../style/beta-release-details.style.ts";
import { openBetaLink } from "../util/open-beta-link.util.ts";

import type { BetaReleaseType } from "../type/beta-release.type.ts";

const BetaCommitUrlPrefix = "https://github.com/vitalyiegorov/suuudokuuu/commit/";

const formatBetaDate = (date: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(date),
  );

interface Props {
  readonly release: BetaReleaseType;
}

export const BetaReleaseDetails = ({ release }: Props) => {
  const { i18n, t } = useLingui();
  const builtAt = formatBetaDate(release.builtAt, i18n.locale);
  const publishedAt = formatBetaDate(release.publishedAt, i18n.locale);
  const commitUrl = `${BetaCommitUrlPrefix}${release.commitSha}`;
  const { commitShortSha } = release;

  const handleOpenError = () => {
    Alert.alert(t`Unable to open link`, t`The commit link could not be opened on this device.`);
  };
  const handleCommitPress = () => {
    openBetaLink(commitUrl, handleOpenError);
  };

  return (
    <AppCard style={styles.card}>
      <View style={styles.section}>
        <AppText selectable variant="heading">
          {release.name} · {release.version}
        </AppText>
        <View style={styles.metadata}>
          <AppText selectable tone="hint">
            <Trans>Built:</Trans> {builtAt}
          </AppText>
          <AppText selectable tone="hint">
            <Trans>Published:</Trans> {publishedAt}
          </AppText>
        </View>
        <AppButton
          accessibilityHint={t`Opens this commit on GitHub`}
          accessibilityLabel={t`Open commit ${commitShortSha} on GitHub`}
          accessibilityRole="link"
          icon={LucideExternalLink}
          onPress={handleCommitPress}
          size="sm"
          style={styles.commitButton}
          testID={BetaScreenSelectorsEnum.CommitButton}
          text={t`Commit ${commitShortSha}`}
          variant="secondary"
        />
      </View>

      <View style={styles.section}>
        <AppText tone="hint" variant="overline">
          <Trans>Release notes</Trans>
        </AppText>
        <AppText selectable>{release.releaseNotes}</AppText>
      </View>

      <View style={styles.section}>
        <AppText tone="hint" variant="overline">
          <Trans>SHA-256 checksums</Trans>
        </AppText>
        <View style={styles.checksumGroup}>
          <AppText tone="hint" variant="captionStrong">
            IPA
          </AppText>
          <AppText selectable style={styles.checksum} variant="caption">
            {release.checksums.ipa}
          </AppText>
        </View>
        <View style={styles.checksumGroup}>
          <AppText tone="hint" variant="captionStrong">
            APK
          </AppText>
          <AppText selectable style={styles.checksum} variant="caption">
            {release.checksums.apk}
          </AppText>
        </View>
      </View>
    </AppCard>
  );
};

import { Trans, useLingui } from "@lingui/react/macro";
import { Breakpoints } from "@suuudokuuu/theme";
import { AppButton, AppDivider, AppText, useAppLayout } from "@suuudokuuu/ui";
import LucideClipboardPaste from "lucide-react-native/icons/clipboard-paste";
import LucideImage from "lucide-react-native/icons/image";
import LucidePencil from "lucide-react-native/icons/pencil";
import LucideScanLine from "lucide-react-native/icons/scan-line";
import { View } from "react-native";

import { ImportScreenSelectorsEnum } from "../enum/import-screen-selectors.enum.ts";
import { ImportSourcesStyles as styles } from "../style/import-sources.style.ts";

import { ImportSourceRow } from "./import-source-row.component.tsx";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly onScan: () => void;
  readonly onPhotos: () => void;
  readonly onPaste: () => void;
  readonly onType: () => void;
}

export const ImportSources = ({ children, onScan, onPhotos, onPaste, onType }: Props) => {
  const { t } = useLingui();
  const isNoteUnderScan = useAppLayout().width >= Breakpoints.md;

  const note = (
    <AppText style={styles.text} tone="hint" variant="caption">
      <Trans>Recognized on your device</Trans>
    </AppText>
  );

  return (
    <View style={styles.sources} testID={ImportScreenSelectorsEnum.Sources}>
      <View style={styles.scan}>
        <AppButton
          accessibilityLabel={t`Scan a puzzle`}
          detail={t`Newspaper, book or screen`}
          icon={LucideScanLine}
          onPress={onScan}
          testID={ImportScreenSelectorsEnum.ScanButton}
          text={t`Scan a puzzle`}
        />
        {isNoteUnderScan ? note : null}
      </View>
      <View style={styles.rows}>
        <ImportSourceRow
          icon={LucideImage}
          onPress={onPhotos}
          testID={ImportScreenSelectorsEnum.PhotosButton}
          title={t`Photos`}
        />
        <AppDivider inset="both" />
        <ImportSourceRow
          icon={LucideClipboardPaste}
          onPress={onPaste}
          testID={ImportScreenSelectorsEnum.PasteButton}
          title={t`Paste`}
        />
        <AppDivider inset="both" />
        <ImportSourceRow
          icon={LucidePencil}
          onPress={onType}
          testID={ImportScreenSelectorsEnum.TypeButton}
          title={t`Type it in`}
        />
      </View>
      <View style={styles.footerSlot(!isNoteUnderScan)}>
        {children ?? (isNoteUnderScan ? null : note)}
      </View>
    </View>
  );
};

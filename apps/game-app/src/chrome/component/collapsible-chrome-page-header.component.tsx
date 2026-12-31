import { SpacingConstant } from "@suuudokuuu/theme";
import { useState } from "react";

import {
  CollapsibleHeader,
  CollapsibleHeaderSlot,
  CollapsibleHeaderTitleSlot,
} from "@rnw-community/react-native-screen-chrome";
import { isDefined } from "@rnw-community/shared";

import { AppScreenChromeLayoutConfig } from "../constant/app-screen-chrome-layout-config.constant.ts";
import { CollapsibleChromePageHeaderStyles as styles } from "../style/collapsible-chrome-page-header.style.ts";

import { ChromeTitle } from "./chrome-title.component.tsx";
import { HeaderBackButton } from "./header-back-button.component.tsx";

import type { ReactNode } from "react";
import type { LayoutChangeEvent } from "react-native";

interface Props {
  readonly isTabRoot: boolean;
  readonly marginHorizontal: number;
  readonly title: string;
  readonly trailing?: ReactNode;
}

const { contentHorizontalPadding } = AppScreenChromeLayoutConfig;

export const CollapsibleChromePageHeader = (props: Props) => {
  const { isTabRoot, marginHorizontal, title, trailing } = props;

  const [trailingWidth, setTrailingWidth] = useState(0);

  const contentColumnStyle = { marginHorizontal };
  const expandedTitleLayerStyles = [
    styles.expandedTitleLayer,
    isTabRoot && styles.tabRootExpandedTitleLayer,
    isDefined(trailing) && {
      paddingEnd: contentHorizontalPadding + trailingWidth + SpacingConstant.sm,
    },
    contentColumnStyle,
  ];
  const persistentLayerStyles = [styles.persistentLayer, contentColumnStyle];

  const handleTrailingLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    setTrailingWidth(nativeEvent.layout.width);
  };

  return (
    <CollapsibleHeader
      collapsedContentContainerStyle={styles.titleLayer}
      expandedContentContainerStyle={expandedTitleLayerStyles}
      persistentContentContainerStyle={persistentLayerStyles}
    >
      <CollapsibleHeaderSlot>
        {isTabRoot ? null : <HeaderBackButton style={styles.backButton} />}
      </CollapsibleHeaderSlot>
      <CollapsibleHeaderTitleSlot>
        <ChromeTitle title={title} variant="title" />
        <ChromeTitle title={title} variant="label" />
      </CollapsibleHeaderTitleSlot>
      <CollapsibleHeaderSlot onLayout={handleTrailingLayout}>{trailing}</CollapsibleHeaderSlot>
    </CollapsibleHeader>
  );
};

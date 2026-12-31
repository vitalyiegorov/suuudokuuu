import {
  CompactMaxFontSizeMultiplierConstant,
  MaxFontSizeMultiplierConstant,
} from "@suuudokuuu/theme";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { useWindowDimensions } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { IsPadConstant } from "../../@generic/constant/is-pad.constant.ts";
import { SheetFrame } from "../../chrome/component/sheet-frame.component.tsx";
import { getSheetReferenceHeight } from "../../chrome/util/get-sheet-reference-height.util.ts";
import { SettingsOptionSheet } from "../component/settings-option-sheet.component.tsx";
import { useSettingsOptionSheetConfig } from "../hook/use-settings-option-sheet-config.hook.ts";

const BaseContentHeight = 124;
const CompactMaxOptionCount = 4;
const DetentPrecision = 100;
const ExpandedDetent = 0.88;
const FullDetent = 1;
const MaxInitialDetent = 0.64;
const MinInitialDetent = 0.32;
const MinimumScreenHeight = 1;
const RowMinHeight = 66;

const getAllowedDetents = (optionCount: number, screenHeight: number, fontScale: number) => {
  const textScale = Math.min(Math.max(fontScale, 1), MaxFontSizeMultiplierConstant);
  const contentHeight = (BaseContentHeight + RowMinHeight * optionCount) * textScale;
  const measuredScreenHeight = Math.max(screenHeight, MinimumScreenHeight);
  const unclampedDetent = contentHeight / measuredScreenHeight;
  const windowDetent =
    textScale > CompactMaxFontSizeMultiplierConstant ? ExpandedDetent : MaxInitialDetent;
  const maximumDetent = IsPadConstant ? FullDetent : windowDetent;
  const boundedDetent = Math.min(Math.max(unclampedDetent, MinInitialDetent), maximumDetent);
  const initialDetent = Math.ceil(boundedDetent * DetentPrecision) / DetentPrecision;

  if (optionCount <= CompactMaxOptionCount || initialDetent >= ExpandedDetent) {
    return [initialDetent];
  }

  return [initialDetent, ExpandedDetent];
};

export const SettingsOptionSheetScreen = () => {
  const { fontScale, height } = useWindowDimensions();
  const params = useLocalSearchParams<{ setting?: string | string[] }>();
  const setting = Array.isArray(params.setting) ? null : (params.setting ?? null);
  const config = useSettingsOptionSheetConfig(setting);

  const canGoBack = router.canGoBack();

  useEffect(() => {
    if (!isDefined(config) && canGoBack) {
      router.back();
    }
  }, [config, canGoBack]);

  if (!isDefined(config)) {
    return canGoBack ? null : <Redirect href={HomeHrefConstant} />;
  }

  return (
    <SheetFrame
      accessibilityLabel={config.title}
      detents={getAllowedDetents(config.items.length, getSheetReferenceHeight(height), fontScale)}
      isContentSized
    >
      <SettingsOptionSheet
        description={config.description}
        items={config.items}
        title={config.title}
      />
    </SheetFrame>
  );
};

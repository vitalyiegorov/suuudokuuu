import { useLingui } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Platform, ScrollView, useWindowDimensions } from "react-native";

import { isNotEmptyString } from "@rnw-community/shared";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { IsPadConstant } from "../../@generic/constant/is-pad.constant.ts";
import { SheetFrame } from "../../chrome/component/sheet-frame.component.tsx";
import { SheetHeader } from "../../chrome/component/sheet-header.component.tsx";
import { RatingExplainer } from "../component/rating-explainer.component.tsx";
import { RatingExplainerCeilingParamValue } from "../constant/rating-explainer-ceiling-param-value.constant.ts";
import { useDifficultyStats } from "../hook/use-difficulty-stats.hook.ts";
import { historyGetBestRating } from "../util/history-get-best-rating.util.ts";

const PadDetent = 0.9;
const WindowDetent = 0.75;
const RatingExplainerDetent = IsPadConstant ? PadDetent : WindowDetent;
const LargeTextDetent = 1;

export const RatingExplainerSheetScreen = () => {
  const { t } = useLingui();
  const { fontScale } = useWindowDimensions();
  const params = useLocalSearchParams<{
    rating?: string | string[];
    isCeiling?: string | string[];
  }>();
  const ratingParam = Array.isArray(params.rating) ? "" : (params.rating ?? "");
  const isCeilingParam = Array.isArray(params.isCeiling) ? "" : (params.isCeiling ?? "");
  const parsedRating = Number(ratingParam);
  const hasValidRating = isNotEmptyString(ratingParam) && !Number.isNaN(parsedRating);
  const bestRating = historyGetBestRating(useDifficultyStats());
  const canGoBack = router.canGoBack();
  const shouldGoBack = !hasValidRating && canGoBack;

  useEffect(() => {
    if (shouldGoBack) {
      router.back();
    }
  }, [shouldGoBack]);

  if (!hasValidRating) {
    return canGoBack ? null : <Redirect href={HomeHrefConstant} />;
  }

  const detents = [
    fontScale > CompactMaxFontSizeMultiplierConstant ? LargeTextDetent : RatingExplainerDetent,
  ];
  const sheetTitle = t`The SE difficulty scale`;
  const webScrollProps =
    Platform.OS === "web"
      ? { accessibilityLabel: sheetTitle, role: "region" as const, tabIndex: 0 as const }
      : {};

  return (
    <SheetFrame accessibilityLabel={sheetTitle} detents={detents} isContentSized>
      <SheetHeader title={sheetTitle} />
      <ScrollView showsVerticalScrollIndicator={false} {...webScrollProps}>
        <RatingExplainer
          bestRating={bestRating}
          isCeiling={isCeilingParam === RatingExplainerCeilingParamValue}
          rating={parsedRating}
        />
      </ScrollView>
    </SheetFrame>
  );
};

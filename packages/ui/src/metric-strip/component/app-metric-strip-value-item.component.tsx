import { AppMetricStripItem } from "./app-metric-strip-item.component.tsx";
import { AppMetricStripValue } from "./app-metric-strip-value.component.tsx";

import type { ComponentProps } from "react";

interface Props extends Pick<
  ComponentProps<typeof AppMetricStripValue>,
  "size" | "testID" | "value"
> {
  readonly label?: string | undefined;
}

export const AppMetricStripValueItem = ({ label, ...props }: Props) => (
  <AppMetricStripItem label={label}>
    <AppMetricStripValue {...props} />
  </AppMetricStripItem>
);

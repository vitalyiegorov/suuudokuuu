export const resolveUnistyleForAnimated = <
  StyleType extends object & {
    readonly backgroundColor?: never;
    readonly borderColor?: never;
    readonly color?: never;
  },
>(
  style: StyleType,
): Partial<StyleType> => {
  const resolvedStyle: Partial<StyleType> = {};

  for (const [propertyName, descriptor] of Object.entries(
    Object.getOwnPropertyDescriptors(style),
  )) {
    if (!propertyName.startsWith("unistyles_")) {
      Reflect.set(
        resolvedStyle,
        propertyName,
        typeof descriptor.get === "function" ? descriptor.get.call(style) : descriptor.value,
      );
    }
  }

  return resolvedStyle;
};

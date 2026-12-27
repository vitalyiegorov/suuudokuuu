import { COMFORT_SCALE } from "../constant/comfort-scale.constant.ts";

export const buildComfortScaleInitScript = (): string => {
  const scaleByStepId = JSON.stringify(
    Object.fromEntries(COMFORT_SCALE.STEPS.map((step) => [step.id, step.scale])),
  );

  return `(function () {
    try {
        var scaleByStepId = ${scaleByStepId};
        var storedStepId = window.localStorage.getItem('${COMFORT_SCALE.STORAGE_KEY}');
        var scale = storedStepId ? scaleByStepId[storedStepId] : undefined;

        if (scale) {
            document.documentElement.style.setProperty('${COMFORT_SCALE.CSS_PROPERTY}', String(scale));
        }
    } catch (error) {}
})();`;
};

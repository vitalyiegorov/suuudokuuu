import { emptyFn, isDefined } from "@rnw-community/shared";

const bootModuleLoaders = [
  () => import("effect/Effect"),
  () => import("effect/Schema"),
  () => import("effect/Stream"),
  () => import("effect/reactivity/Atom"),
  () => import("react-native-reanimated"),
  () => import("react-native-gesture-handler"),
  () => import("expo-router"),
];

export const warmBootModules = ([loadModule, ...nextLoaders] = bootModuleLoaders) => {
  if (!isDefined(loadModule)) {
    return;
  }

  setTimeout(() => {
    loadModule()
      .then(() => warmBootModules(nextLoaders))
      .catch(emptyFn);
  }, 0);
};

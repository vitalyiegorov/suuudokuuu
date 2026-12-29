import "./unistyles.config.ts";
import "expo-router/entry";
import { warmBootModules } from "./src/shell/util/warm-boot-modules.util.ts";

warmBootModules();

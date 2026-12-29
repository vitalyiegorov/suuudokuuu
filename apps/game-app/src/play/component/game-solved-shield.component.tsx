import { StyleSheet, View } from "react-native";

import { useGameSnapshot } from "../../game/hook/use-game-snapshot.hook.ts";

export const GameSolvedShield = () =>
  useGameSnapshot().isWon ? <View collapsable={false} style={StyleSheet.absoluteFill} /> : null;

import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { ImportScreenStyles as styles } from "../style/import-screen.style.ts";

import { ImportBoard } from "./import-board.component.tsx";
import { ImportCellKind } from "./import-cell-kind.component.tsx";

import type { useImportLayout } from "../hook/use-import-layout.hook.ts";
import type { useImportReview } from "../hook/use-import-review.hook.ts";
import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly dock: ReactNode;
  readonly conflictCellIndexes: readonly number[];
  readonly layout: Pick<
    ReturnType<typeof useImportLayout>,
    "boardGeometry" | "controlsWidth" | "statusHeight" | "statusWidth"
  >;
  readonly review: Pick<
    ReturnType<typeof useImportReview>,
    "puzzleString" | "selectCell" | "state" | "toggleEntry"
  >;
}

export const ImportReviewBoard = ({
  children,
  dock,
  conflictCellIndexes,
  layout,
  review,
}: Props) => {
  const { state, puzzleString, selectCell, toggleEntry } = review;
  const statusSlotStyles = [
    styles.statusSlot,
    { height: layout.statusHeight, width: layout.statusWidth },
  ];

  const board = (
    <ImportBoard
      geometry={layout.boardGeometry}
      review={state}
      conflictCellIndexes={conflictCellIndexes}
      onSelectCell={selectCell}
      puzzleString={puzzleString}
    />
  );
  const status = (
    <View style={statusSlotStyles}>
      {children}
      <View style={styles.cellKind}>
        <ImportCellKind
          onToggle={toggleEntry}
          puzzleString={puzzleString}
          review={state}
          width={layout.controlsWidth}
        />
      </View>
    </View>
  );

  return isDefined(dock) ? (
    <View style={styles.wideReview}>
      {board}
      <View style={styles.wideControls}>
        {status}
        {dock}
      </View>
    </View>
  ) : (
    <>
      {board}
      {status}
    </>
  );
};

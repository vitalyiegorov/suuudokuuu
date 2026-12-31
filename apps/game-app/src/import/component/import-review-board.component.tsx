import { View } from "react-native";

import { ImportScreenStyles as styles } from "../style/import-screen.style.ts";

import { ImportBoard } from "./import-board.component.tsx";
import { ImportCellKind } from "./import-cell-kind.component.tsx";

import type { BoardGeometryInterface } from "../../game/interface/board-geometry.interface.ts";
import type { useImportReview } from "../hook/use-import-review.hook.ts";
import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly conflictCellIndexes: readonly number[];
  readonly geometry: BoardGeometryInterface;
  readonly review: Pick<
    ReturnType<typeof useImportReview>,
    "puzzleString" | "selectCell" | "state" | "toggleEntry"
  >;
  readonly statusHeight: number;
  readonly statusWidth: number;
}

export const ImportReviewBoard = ({
  children,
  conflictCellIndexes,
  geometry,
  review,
  statusHeight,
  statusWidth,
}: Props) => {
  const { state, puzzleString, selectCell, toggleEntry } = review;
  const statusSlotStyles = [styles.statusSlot, { height: statusHeight, width: statusWidth }];

  return (
    <>
      <ImportBoard
        geometry={geometry}
        review={state}
        conflictCellIndexes={conflictCellIndexes}
        onSelectCell={selectCell}
        puzzleString={puzzleString}
      />
      <View style={statusSlotStyles}>
        {children}
        <View style={styles.cellKind}>
          <ImportCellKind
            onToggle={toggleEntry}
            puzzleString={puzzleString}
            review={state}
            width={geometry.boardSize}
          />
        </View>
      </View>
    </>
  );
};

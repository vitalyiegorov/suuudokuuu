import { CellMarkEnum, getCellKey } from "@suuudokuuu/generator";

import { isDefined } from "@rnw-community/shared";

import type { FieldEngineOptionsInterface } from "../interface/field-engine-options.interface.ts";
import type { FieldSnapshotInterface } from "../interface/field-snapshot.interface.ts";
import type { FieldCellMarksType } from "../type/field-cell-marks.type.ts";
import type { CellInterface } from "@suuudokuuu/generator";

export class FieldMarks {
  private cellMarks: FieldCellMarksType;
  private isMarkMode = false;
  private activeMark = CellMarkEnum.BLUE;

  constructor({ cellMarks = {} }: Pick<FieldEngineOptionsInterface, "cellMarks">) {
    this.cellMarks = cellMarks;
  }

  get CellMarks(): FieldCellMarksType {
    return this.cellMarks;
  }

  get Snapshot(): Pick<FieldSnapshotInterface, "activeMark" | "cellMarks" | "isMarkMode"> {
    return {
      activeMark: this.activeMark,
      cellMarks: this.cellMarks,
      isMarkMode: this.isMarkMode,
    };
  }

  toggleMarkMode(): void {
    this.isMarkMode = !this.isMarkMode;
  }

  leaveMarkMode(): boolean {
    const { isMarkMode: wasMarkMode } = this;
    this.isMarkMode = false;

    return wasMarkMode;
  }

  selectMark(mark: CellMarkEnum): void {
    this.activeMark = mark;
  }

  toggleCell(cell: CellInterface): FieldCellMarksType {
    const cellKey = getCellKey(cell);

    return this.cellMarks[cellKey] === this.activeMark
      ? this.removeCell(cell)
      : { ...this.cellMarks, [cellKey]: this.activeMark };
  }

  removeCell(cell: CellInterface): FieldCellMarksType {
    const cellKey = getCellKey(cell);

    return isDefined(this.cellMarks[cellKey])
      ? Object.fromEntries(Object.entries(this.cellMarks).filter(([key]) => key !== cellKey))
      : this.cellMarks;
  }

  clear(clearedMark?: CellMarkEnum): FieldCellMarksType {
    const entries = Object.entries(this.cellMarks);
    const keptEntries = isDefined(clearedMark)
      ? entries.filter(([, mark]) => mark !== clearedMark)
      : [];

    return keptEntries.length === entries.length ? this.cellMarks : Object.fromEntries(keptEntries);
  }

  restore(cellMarks: FieldCellMarksType): void {
    this.cellMarks = cellMarks;
  }
}

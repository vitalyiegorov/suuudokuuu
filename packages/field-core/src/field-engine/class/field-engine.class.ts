import { emptyScoredCells } from "@suuudokuuu/generator";

import { isDefined } from "@rnw-community/shared";

import { HintLevelEnum } from "../../step-script/enum/hint-level.enum.ts";
import { StepScriptStepKindEnum } from "../../step-script/enum/step-script-step-kind.enum.ts";
import { addFieldCellStates } from "../util/add-field-cell-states.util.ts";

import { FieldCandidates } from "./field-candidates.class.ts";
import { FieldGrid } from "./field-grid.class.ts";
import { FieldHintPages } from "./field-hint-pages.class.ts";
import { FieldHistory } from "./field-history.class.ts";
import { FieldMarks } from "./field-marks.class.ts";
import { FieldStore } from "./field-store.class.ts";

import type { StepScriptInterface } from "../../step-script/interface/step-script.interface.ts";
import type { FieldCandidateStateInterface } from "../interface/field-candidate-state.interface.ts";
import type { FieldEngineOptionsInterface } from "../interface/field-engine-options.interface.ts";
import type { FieldHistoryStateInterface } from "../interface/field-history-state.interface.ts";
import type { FieldMoveResultInterface } from "../interface/field-move-result.interface.ts";
import type { FieldSnapshotInterface } from "../interface/field-snapshot.interface.ts";
import type { SerializedFieldStateInterface } from "../interface/serialized-field-state.interface.ts";
import type { FieldDirectionType } from "../type/field-direction.type.ts";
import type { CellInterface, CellMarkEnum, DifficultyEnum, Sudoku } from "@suuudokuuu/generator";
import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

export class FieldEngine extends FieldStore {
  private readonly difficulty: DifficultyEnum;
  private readonly candidates: FieldCandidates;
  private readonly grid: FieldGrid;
  private readonly marks: FieldMarks;
  private readonly history = new FieldHistory();
  private readonly hintPages = new FieldHintPages();
  private mistakes: number;
  private stepScript: StepScriptInterface | null = null;
  private cellSelectedBeforeHint: CellInterface | null = null;
  private hintEliminationStreak = 0;

  constructor(options: FieldEngineOptionsInterface) {
    super();
    this.difficulty = options.difficulty;
    this.candidates = new FieldCandidates(options);
    this.grid = new FieldGrid(options);
    this.marks = new FieldMarks(options);
    this.mistakes = options.mistakes ?? 0;
  }
  get Sudoku(): Sudoku {
    return this.grid.Sudoku;
  }

  serialize(): SerializedFieldStateInterface {
    return {
      sudokuString: this.grid.Sudoku.toString(),
      difficulty: this.difficulty,
      ...this.candidates.Snapshot,
      ...this.candidates.captureState(),
      cellMarks: this.marks.CellMarks,
      mistakes: this.mistakes,
    };
  }

  selectCell(cell?: CellInterface): void {
    this.grid.selectCell(cell);
    this.publish();
  }

  moveSelection(direction: FieldDirectionType): void {
    this.grid.moveSelection(direction);
    this.publish();
  }

  toggleInputMode(): void {
    if (!this.marks.leaveMarkMode() || !this.candidates.IsCandidateInput) {
      this.candidates.toggleInputMode();
    }
    this.publish();
  }

  toggleMarkMode(): void {
    this.marks.toggleMarkMode();
    this.publish();
  }

  selectMark(mark: CellMarkEnum): void {
    this.marks.selectMark(mark);
    this.publish();
  }

  toggleCellMark(cell: CellInterface): void {
    this.commitMarks(this.marks.toggleCell(cell));
  }

  removeCellMark(cell: CellInterface): void {
    this.commitMarks(this.marks.removeCell(cell));
  }

  clearCellMarks(mark?: CellMarkEnum): void {
    this.commitMarks(this.marks.clear(mark));
  }

  toggleShowAutoCandidates(): void {
    this.candidates.toggleShowAutoCandidates();
    this.publish();
  }

  getCellCandidates(cell: CellInterface): number[] {
    return this.candidates.getCellCandidates(this.grid.Sudoku, cell);
  }

  inputValue(value: number): FieldMoveResultInterface | null {
    const { SelectedCell: selectedCell } = this.grid;
    if (!this.grid.Sudoku.isBlankCell(selectedCell)) {
      return null;
    }

    if (this.candidates.IsCandidateInput) {
      this.toggleCandidate(selectedCell, value);

      return null;
    }

    return this.placeValue(selectedCell, value);
  }

  placeValue(
    cell: CellInterface,
    value: number,
    hintTechnique?: SolutionTechniqueEnum,
  ): FieldMoveResultInterface | null {
    if (!this.grid.Sudoku.isBlankCell(cell)) {
      return null;
    }
    const targetCell = { ...cell, value };

    return this.grid.Sudoku.isCorrectValue(targetCell)
      ? this.registerPlacement(targetCell, hintTechnique)
      : this.registerMistake(targetCell);
  }

  toggleCandidate(cell: CellInterface, value: number): void {
    this.commitCandidates(this.candidates.toggleValue(cell, value));
  }

  clearCandidates(cell: CellInterface): void {
    this.commitCandidates(this.candidates.clearCell(cell));
  }

  readonly canEraseValue = (cell: CellInterface): boolean => this.grid.getEraseIndex(cell) >= 0;

  eraseValue(cell: CellInterface): void {
    const sudokuString = this.grid.getErasedGrid(cell);
    if (isDefined(sudokuString)) {
      const previous = this.captureState();
      const next = {
        ...previous,
        sudokuString,
        eliminatedCandidates: {},
        hintEliminationStreak: 0,
      };
      this.history.push({ previous, next });
      this.restoreState(next);
    }
  }

  removeCandidate(cell: CellInterface, value: number): void {
    this.commitCandidates(this.candidates.removeValue(cell, value));
  }
  undo(): boolean {
    return this.restoreState(this.history.undo());
  }
  redo(): boolean {
    return this.restoreState(this.history.redo());
  }

  startStepScript(script: StepScriptInterface, hintLevel = HintLevelEnum.WALKTHROUGH): void {
    this.cellSelectedBeforeHint = this.grid.SelectedCell ?? this.cellSelectedBeforeHint;
    this.stepScript = script;
    this.hintPages.start(script, hintLevel);
    this.grid.selectCell();
    this.publish();
  }

  hintNext(): boolean {
    return this.showHintPage(this.hintPages.PageIndex + 1) > 0;
  }

  hintBack(): void {
    this.showHintPage(this.hintPages.PageIndex - 1);
  }

  hintSkipToEnd(): number {
    return Math.max(this.showHintPage(this.hintPages.PageCount - 1), 0);
  }

  stepScriptNext(): boolean {
    return this.showHintPage(this.hintPages.findNextStepPageIndex()) >= 0;
  }

  stepScriptBack(): boolean {
    return this.showHintPage(this.hintPages.findPreviousStepPageIndex()) >= 0;
  }

  stepScriptReset(): boolean {
    return this.showHintPage(this.hintPages.findLevelPageIndex()) >= 0;
  }

  applyStepScript(): void {
    const script = this.stepScript;
    if (!isDefined(script)) {
      return;
    }

    const { placement } = script;
    const placementTechnique =
      script.steps.findLast((step) => isDefined(step.narration.placement))?.narration.technique ??
      script.technique;
    const strikeSteps = isDefined(placement)
      ? []
      : script.steps.filter((step) => step.kind === StepScriptStepKindEnum.StrikeCandidates);

    this.commitCandidates(
      this.candidates.eliminate(script.eliminations),
      this.hintEliminationStreak + strikeSteps.length,
    );

    if (isDefined(placement)) {
      this.placeValue(placement.cell, placement.value, placementTechnique);
    }

    this.stopStepScript();
  }

  stopStepScript(): void {
    if (isDefined(this.stepScript)) {
      if (!isDefined(this.grid.SelectedCell) && isDefined(this.cellSelectedBeforeHint)) {
        this.grid.selectCell(this.cellSelectedBeforeHint);
      }
      this.cellSelectedBeforeHint = null;
      this.stepScript = null;
      this.hintPages.clear();
      this.publish();
    }
  }

  protected override createSnapshot(
    previousStates: FieldSnapshotInterface["cellStates"],
  ): FieldSnapshotInterface {
    return addFieldCellStates(this.grid.Sudoku, previousStates, {
      ...this.grid.Snapshot,
      difficulty: this.difficulty,
      ...this.candidates.Snapshot,
      ...this.marks.Snapshot,
      mistakes: this.mistakes,
      canUndo: this.history.CanUndo,
      canRedo: this.history.CanRedo,
      stepScript: this.stepScript,
      ...this.hintPages.Snapshot,
      hintEliminationStreak: this.hintEliminationStreak,
    });
  }

  private showHintPage(pageIndex: number): number {
    const revealedLevelCount = this.hintPages.showPage(pageIndex);
    if (revealedLevelCount >= 0) {
      this.publish();
    }

    return revealedLevelCount;
  }

  private registerPlacement(
    cell: CellInterface,
    hintTechnique?: SolutionTechniqueEnum,
  ): FieldMoveResultInterface {
    const previousState = this.captureState();
    const scoredCells = this.grid.Sudoku.setCellValue(cell);
    this.candidates.prunePeers(this.grid.Sudoku, cell);
    this.grid.selectCell({ ...cell });
    this.hintEliminationStreak = 0;
    this.history.push({ previous: previousState, next: this.captureState() });
    const result: FieldMoveResultInterface = {
      cell,
      isCorrect: true,
      scoredCells,
      ...(isDefined(hintTechnique) && { hintTechnique }),
    };

    this.publish();
    this.events.emit("moveApplied", result);
    if (scoredCells.isWon) {
      this.events.emit("completed", scoredCells);
    }

    return result;
  }

  private registerMistake(cell: CellInterface): FieldMoveResultInterface {
    this.mistakes += 1;
    const result: FieldMoveResultInterface = {
      cell,
      isCorrect: false,
      scoredCells: { ...emptyScoredCells },
    };
    this.publish();
    this.events.emit("mistake", { cell, mistakes: this.mistakes });

    return result;
  }

  private commitCandidates(
    nextState: FieldCandidateStateInterface,
    hintEliminationStreak = this.hintEliminationStreak,
  ): void {
    if (this.candidates.isChangedBy(nextState)) {
      const previousState = this.captureState();
      this.candidates.restore(nextState);
      this.hintEliminationStreak = hintEliminationStreak;
      this.history.push({ previous: previousState, next: this.captureState() });
      this.publish();
    }
  }

  private commitMarks(cellMarks: FieldMarks["CellMarks"]): void {
    if (cellMarks !== this.marks.CellMarks) {
      const previousState = this.captureState();
      this.marks.restore(cellMarks);
      this.history.push({ previous: previousState, next: this.captureState() });
      this.publish();
    }
  }

  private captureState(): FieldHistoryStateInterface {
    const { hintEliminationStreak } = this;

    return {
      sudokuString: this.grid.Sudoku.toString(),
      ...this.candidates.captureState(),
      cellMarks: this.marks.CellMarks,
      hintEliminationStreak,
    };
  }

  private restoreState(state: FieldHistoryStateInterface | null): boolean {
    if (!isDefined(state)) {
      return false;
    }
    this.grid.restore(state.sudokuString);
    this.candidates.restore(state);
    this.marks.restore(state.cellMarks);
    this.hintEliminationStreak = state.hintEliminationStreak;
    this.publish();

    return true;
  }
}

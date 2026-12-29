export interface TechniqueExampleCellInterface {
  label: string;
  value: number;
  placedValue: number;
  candidates: number[];
  eliminatedCandidates: number[];
  patternCandidates: readonly number[];
  isPatternCell: boolean;
  isTargetCell: boolean;
}

import dynamic from 'next/dynamic';

import { SolverStepControls } from './solver-step-controls.component.tsx';
import { SolverStepItem } from './solver-step-item.component.tsx';

import type { SolverStepInterface } from '../interface/solver-step.interface.ts';
import type { DifficultyEnum } from '@suuudokuuu/generator';

const SolverStepPreview = dynamic(async () => (await import('./solver-step-preview.component.tsx')).SolverStepPreview, {
    ssr: false
});

interface Props {
    steps: SolverStepInterface[];
    difficulty: DifficultyEnum;
    selectedStepIndex: number | null;
    onSelectStep: (index: number | null) => void;
}

export const SolverStepList = ({ difficulty, onSelectStep, selectedStepIndex, steps }: Props) => (
    <ol className="solver-steps">
        {steps.map(step => {
            const isSelected = step.index === selectedStepIndex;
            const preview = isSelected ? (
                <>
                    <SolverStepPreview difficulty={difficulty} step={step} />
                    <SolverStepControls index={step.index} onSelectStep={onSelectStep} stepCount={steps.length} />
                </>
            ) : null;

            return (
                <SolverStepItem isSelected={isSelected} key={step.index} onSelect={onSelectStep} step={step}>
                    {preview}
                </SolverStepItem>
            );
        })}
    </ol>
);

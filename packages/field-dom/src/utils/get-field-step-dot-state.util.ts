type FieldStepDotStateType = 'active' | 'done' | 'pending';

export const getFieldStepDotState = (dotIndex: number, stepIndex: number): FieldStepDotStateType => {
    if (dotIndex === stepIndex) {
        return 'active';
    }

    return dotIndex < stepIndex ? 'done' : 'pending';
};

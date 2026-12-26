interface StoryOpeningInterface {
    readonly givens: string;
    readonly solution: string;
    readonly target: number;
    readonly proof: readonly number[];
    readonly digit: number;
}

interface StoryHintInterface {
    readonly givens: string;
    readonly pattern: readonly number[];
    readonly eliminated: readonly number[];
    readonly candidates: readonly number[];
    readonly digit: number;
}

export interface StoryDataInterface {
    readonly opening: StoryOpeningInterface;
    readonly hint: StoryHintInterface;
    readonly levels: readonly string[];
}

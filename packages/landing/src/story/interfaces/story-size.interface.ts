export interface StorySizeInterface {
    readonly width: number;
    readonly height: number;
    readonly pixelRatio: number;
    readonly isMirrored: boolean;
    readonly rooms: readonly number[];
}

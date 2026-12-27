import { describe, expect, it } from 'bun:test';

import { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

import { createVarintCodec } from '../../src/binary-codec/util/create-varint-codec.util.ts';

const timestampCodec = createVarintCodec(6, 16);
const scoreCodec = createVarintCodec(12, 24);

const roundTrip = (value: number, codec: ReturnType<typeof createVarintCodec>): number => {
    const out = new BitOutputStream();

    codec.write(out, value);

    return codec.read(new BitInputStream(out.bytes()));
};

describe('varint', () => {
    it.each([0, 1, 62, 63])('should round-trip %s through the small field', value => {
        expect.assertions(1);

        expect(roundTrip(value, timestampCodec)).toBe(value);
    });

    it.each([64, 255, 1000, 65535])('should round-trip %s through the large field', value => {
        expect.assertions(1);

        expect(roundTrip(value, timestampCodec)).toBe(value);
    });

    it('should clamp a value above the large field capacity', () => {
        expect.assertions(1);

        expect(roundTrip(70000, timestampCodec)).toBe(65535);
    });

    it('should clamp a negative value to zero', () => {
        expect.assertions(1);

        expect(roundTrip(-5, timestampCodec)).toBe(0);
    });

    it('should truncate a fractional value', () => {
        expect.assertions(1);

        expect(roundTrip(12.7, timestampCodec)).toBe(12);
    });

    it('should support the wider score field widths', () => {
        expect.assertions(2);

        expect(roundTrip(4095, scoreCodec)).toBe(4095);
        expect(roundTrip(4096, scoreCodec)).toBe(4096);
    });
});

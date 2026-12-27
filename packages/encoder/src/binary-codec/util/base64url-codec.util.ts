import { BYTE_BITS } from '../constant/byte-bits.constant.ts';

const BASE64URL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BASE64URL_CHAR_BITS = 6;
const BASE64URL_CHAR_BASE = 2 ** BASE64URL_CHAR_BITS;
const BYTE_BASE = 2 ** BYTE_BITS;

const encode = (bytes: Uint8Array): string => {
    let result = '';
    let accumulator = 0;
    let bitCount = 0;

    for (const byte of bytes) {
        accumulator = accumulator * BYTE_BASE + byte;
        bitCount += BYTE_BITS;

        while (bitCount >= BASE64URL_CHAR_BITS) {
            const divisor = 2 ** (bitCount - BASE64URL_CHAR_BITS);
            result += BASE64URL_ALPHABET.charAt(Math.floor(accumulator / divisor));
            accumulator %= divisor;
            bitCount -= BASE64URL_CHAR_BITS;
        }
    }

    if (bitCount > 0) {
        result += BASE64URL_ALPHABET.charAt(accumulator * 2 ** (BASE64URL_CHAR_BITS - bitCount));
    }

    return result;
};

const decode = (input: string): Uint8Array => {
    const bytes: number[] = [];
    let accumulator = 0;
    let bitCount = 0;

    for (const char of input) {
        const value = BASE64URL_ALPHABET.indexOf(char);
        if (value === -1) {
            throw new Error('Invalid base64url character');
        }

        accumulator = accumulator * BASE64URL_CHAR_BASE + value;
        bitCount += BASE64URL_CHAR_BITS;

        if (bitCount >= BYTE_BITS) {
            const divisor = 2 ** (bitCount - BYTE_BITS);
            bytes.push(Math.floor(accumulator / divisor));
            accumulator %= divisor;
            bitCount -= BYTE_BITS;
        }
    }

    return new Uint8Array(bytes);
};

export const base64urlCodec = { decode, encode } as const;

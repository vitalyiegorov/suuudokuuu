import { cancelResponseBody } from './cancel-response-body.util.js';

export const readBoundedResponseText = async (
    response: Pick<Response, 'body'>,
    maximumByteLength: number,
    signal: AbortSignal
): Promise<string | null> => {
    if (response.body === null) {
        return null;
    }

    const reader = response.body.getReader();
    const textDecoder = new TextDecoder('utf-8', { fatal: true });

    const readRest = async (previousByteLength: number, previousText: string): Promise<string | null> => {
        if (signal.aborted) {
            await cancelResponseBody(reader);

            return null;
        }

        const { done, value } = await reader.read();
        if (done) {
            return previousText.concat(textDecoder.decode());
        }

        const byteLength = previousByteLength + value.byteLength;
        if (byteLength > maximumByteLength) {
            await cancelResponseBody(reader);

            return null;
        }

        return readRest(byteLength, previousText.concat(textDecoder.decode(value, { stream: true })));
    };

    try {
        return await readRest(0, '');
    } catch {
        await cancelResponseBody(reader);

        return null;
    } finally {
        reader.releaseLock();
    }
};

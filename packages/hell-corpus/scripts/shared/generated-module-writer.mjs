import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export const writeGeneratedCorpusModule = ({ outputFile, header, constantName, records, recordBytes, recordBase64Length }) => {
    const fileContents = [
        header,
        "import type { CorpusRecordLookupInterface } from '../interface/corpus-record-lookup.interface';",
        '',
        `export const ${constantName}: CorpusRecordLookupInterface = {`,
        '    corpusBase64:',
        `        '${records.join('')}',`,
        `    corpusSize: ${records.length},`,
        `    recordBase64Length: ${recordBase64Length},`,
        `    recordBytes: ${recordBytes}`,
        '};',
        ''
    ].join('\n');

    mkdirSync(dirname(outputFile), { recursive: true });
    writeFileSync(outputFile, fileContents, 'utf8');
};

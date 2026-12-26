import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export const writeGeneratedCorpusModule = ({ outputFile, header, constantName, records, recordBytes }) => {
    const fileContents = [
        header,
        "import type { CorpusRecordLookupInterface } from '../interface/corpus-record-lookup.interface.ts';",
        '',
        `export const ${constantName}: CorpusRecordLookupInterface = {`,
        `    corpusBase64: '${records.join('')}',`,
        `    recordBytes: ${recordBytes}`,
        '};',
        ''
    ].join('\n');

    mkdirSync(dirname(outputFile), { recursive: true });
    writeFileSync(outputFile, fileContents, 'utf8');
    writeFileSync(
        outputFile.replace('.constant.ts', '-size.constant.ts'),
        `export const ${constantName}_SIZE = ${records.length};\n`,
        'utf8'
    );
};

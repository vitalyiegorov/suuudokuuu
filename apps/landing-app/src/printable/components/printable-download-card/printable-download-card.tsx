import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { Trans } from '@lingui/react/macro';

import { printableSudokuPageMetadata } from '../../../app/(en)/printable/metadata.ts';
import { getActiveLocale } from '../../../i18n/utils/get-active-locale.util.ts';
import { buildLocalePath } from '../../../seo/utils/build-locale-path.util.ts';

import type { ReactNode } from 'react';

const BYTES_PER_KILOBYTE = 1024;

const resolvePublicFile = (filePath: string): string => join(process.cwd(), 'public', filePath);

interface Props {
    readonly title: string;
    readonly fileName: string;
    readonly children: ReactNode;
}

export const PrintableDownloadCard = ({ children, fileName, title }: Props) => {
    const localizedFilePath = `${buildLocalePath(getActiveLocale(), printableSudokuPageMetadata.path)}/${fileName}`;
    const filePath = existsSync(resolvePublicFile(localizedFilePath))
        ? localizedFilePath
        : `${printableSudokuPageMetadata.path}/${fileName}`;
    const fileSizeKilobytes = Math.ceil(statSync(resolvePublicFile(filePath)).size / BYTES_PER_KILOBYTE);

    return (
        <div className="printable-download">
            <a className="printable-download__cta hero__cta" download href={filePath}>
                <Trans>Download {title} (PDF)</Trans>
            </a>
            <ul className="printable-download__facts">
                {children}
                <li>
                    <Trans>{fileSizeKilobytes} KB PDF, US Letter</Trans>
                </li>
            </ul>
        </div>
    );
};

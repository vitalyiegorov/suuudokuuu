import { Trans } from '@lingui/react/macro';
import Link from 'next/link';

import { PRINTABLE_BOOKLET_PAGE_COUNT } from '../../constants/printable-page-count.constant.ts';
import { PRINTABLE_BOOKLET_SIZE } from '../../constants/printable-sample.constant.ts';
import { PrintableDownloadCard } from '../printable-download-card/printable-download-card.tsx';

import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly fileName: string;
    readonly href: string;
    readonly label: string;
    readonly title: string;
}

export const PrintableTierCard = ({ children, fileName, href, label, title }: Props) => (
    <article className="printable-tier">
        <h3>
            <Link href={href}>{label}</Link>
        </h3>
        <p>{children}</p>
        <PrintableDownloadCard fileName={fileName} title={title}>
            <li>
                <Trans>{PRINTABLE_BOOKLET_SIZE} puzzles</Trans>
            </li>
            <li>
                <Trans>{PRINTABLE_BOOKLET_PAGE_COUNT} pages</Trans>
            </li>
            <li>
                <Trans>Solutions included on the last pages</Trans>
            </li>
        </PrintableDownloadCard>
    </article>
);

import type { ReactNode } from 'react';

export interface BreadcrumbInterface {
    readonly label: ReactNode;
    readonly path?: string;
}

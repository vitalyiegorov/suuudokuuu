import { useLingui } from '@lingui/react/macro';

import { extractNodeText } from '../../utils/extract-node-text.util.ts';
import { BreadcrumbListSchema } from '../breadcrumb-list-schema/breadcrumb-list-schema.tsx';
import { BreadcrumbsItem } from '../breadcrumbs-item/breadcrumbs-item.tsx';

import type { BreadcrumbInterface } from '../../interfaces/breadcrumb.interface.ts';

interface Props {
    readonly items: readonly BreadcrumbInterface[];
}

export const Breadcrumbs = ({ items }: Props) => {
    const { t } = useLingui();

    return (
        <nav aria-label={t`Breadcrumb`} className="breadcrumbs">
            <BreadcrumbListSchema items={items} />
            <ol className="breadcrumbs__list">
                {items.map(({ label, path }) => (
                    <BreadcrumbsItem key={extractNodeText(label)} path={path}>
                        {label}
                    </BreadcrumbsItem>
                ))}
            </ol>
        </nav>
    );
};

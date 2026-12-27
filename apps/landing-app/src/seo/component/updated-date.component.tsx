import { Trans } from '@lingui/react/macro';

import { getActiveLocale } from '../../i18n/util/get-active-locale.util.ts';
import { formatPageDate } from '../util/format-page-date.util.ts';

interface Props {
    updatedAt: string;
}

export const UpdatedDate = ({ updatedAt }: Props) => {
    const formattedDate = formatPageDate(updatedAt, getActiveLocale());

    return (
        <p className="page-updated">
            <Trans>
                Updated <time dateTime={updatedAt}>{formattedDate}</time>
            </Trans>
        </p>
    );
};

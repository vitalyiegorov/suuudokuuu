const wrapCopy = (text: string) =>
    text
        .replaceAll(/\b(row|column|box) (?=[1-9])/gu, '$1\u00A0')
        .replace(/^(\S{1,2}) (\S+)\u00A0/u, '$1\u00A0$2 ')
        .replace(/^(\S{1,2}) /u, '$1\u00A0')
        .replace(/ (?=\S+$)/u, '\u00A0');

interface Props {
    readonly index: number;
    readonly pageIndex: number;
    readonly techniqueName: string;
    readonly text: string;
}

export const HintPageText = ({ index, pageIndex, techniqueName, text }: Props) => {
    const hasPreviousPage = index > 0;
    const isHidden = index !== pageIndex;

    return (
        <p aria-hidden={isHidden} className="hint-panel__text" data-has-back={hasPreviousPage}>
            <strong className="hint-panel__lead">{techniqueName} · </strong>
            {wrapCopy(text)}
        </p>
    );
};

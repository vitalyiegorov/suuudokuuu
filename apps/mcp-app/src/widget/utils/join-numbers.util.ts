export const joinNumbers = (values: readonly number[]) =>
    values.length < 2 ? values.join('') : `${values.slice(0, -1).join(', ')} and ${values.at(-1)}`;

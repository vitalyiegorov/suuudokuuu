export const getChainPath = <NodeType extends { readonly parent?: NodeType }>(endNode: NodeType): NodeType[] => {
    const path = [endNode];

    for (let node = endNode.parent; node; node = node.parent) {
        path.push(node);
    }

    path.reverse();

    return path;
};

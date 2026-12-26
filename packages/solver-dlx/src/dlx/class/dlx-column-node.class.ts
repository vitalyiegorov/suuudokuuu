import { DLXNode } from './dlx-node.class.ts';

export class DLXColumnNode extends DLXNode {
    size = 0;

    constructor() {
        super();

        this.column = this;
    }
}

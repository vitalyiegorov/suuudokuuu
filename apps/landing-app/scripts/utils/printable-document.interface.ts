export interface PrintableBookmarkInterface {
  readonly label: string;
  readonly pageNumber: number;
}

export interface PrintableGridInterface {
  readonly digits: string;
  readonly givens: string;
  readonly label: string;
  readonly note?: string;
  readonly linkedPage?: number;
}

export interface PrintableSectionInterface {
  readonly title: string;
  readonly heading: string;
  readonly gridsPerPage: number;
  readonly grids: readonly PrintableGridInterface[];
}

export interface PrintableCoverInterface {
  readonly title: string;
  readonly lines: readonly string[];
  readonly grid: PrintableGridInterface;
  readonly contents: readonly (PrintableBookmarkInterface & { readonly detail: string })[];
}

export interface PrintableDocumentInterface {
  readonly locale: string;
  readonly title: string;
  readonly cover?: PrintableCoverInterface | undefined;
  readonly sections: readonly PrintableSectionInterface[];
  readonly bookmarks?: readonly PrintableBookmarkInterface[];
}

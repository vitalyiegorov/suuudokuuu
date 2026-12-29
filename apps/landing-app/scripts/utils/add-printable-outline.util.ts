import { PDFHexString, PDFName } from "pdf-lib";

import { isDefined, isNotEmptyArray } from "@rnw-community/shared";

import type { PrintableBookmarkInterface } from "./printable-document.interface.ts";
import type { PDFDocument } from "pdf-lib";

export const addPrintableOutline = (
  document: PDFDocument,
  bookmarks: readonly PrintableBookmarkInterface[],
): void => {
  if (!isNotEmptyArray(bookmarks)) {
    return;
  }

  const { catalog, context } = document;
  const outlineRef = context.nextRef();
  const items = bookmarks.map((bookmark) => ({ ...bookmark, ref: context.nextRef() }));

  items.forEach(({ label, pageNumber, ref }, index) => {
    const previous = items[index - 1];
    const next = items[index + 1];

    context.assign(
      ref,
      context.obj({
        Title: PDFHexString.fromText(label),
        Parent: outlineRef,
        Dest: [document.getPage(pageNumber - 1).ref, "Fit"],
        ...(isDefined(previous) && { Prev: previous.ref }),
        ...(isDefined(next) && { Next: next.ref }),
      }),
    );
  });
  context.assign(
    outlineRef,
    context.obj({
      Type: "Outlines",
      First: items[0]?.ref,
      Last: items.at(-1)?.ref,
      Count: items.length,
    }),
  );
  catalog.set(PDFName.of("Outlines"), outlineRef);
};

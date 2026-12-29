import { PDFName, PDFString, grayscale } from "pdf-lib";

import { SITE_ORIGIN } from "../../src/@generic/constant/site-origin.constant.ts";
import { PRINTABLE_PAGE } from "../../src/printable/constant/printable-page.constant.ts";

import type { PDFDocument, PDFFont, PDFObject, PDFPage } from "pdf-lib";

const BLACK = grayscale(0);
const MUTED_GRAY_LEVEL = 0.25;
export const GRAY = grayscale(MUTED_GRAY_LEVEL);
const LINK_DESCENT = 5;
const LINK_ASCENT = PRINTABLE_PAGE.LABEL_HEIGHT - 4;
const ArabicPattern = /\p{Script=Arabic}/u;
const LeftToRightRunPattern = /\w(?:[\w ./:-]*\w)?/gu;

interface TextStyleInterface {
  readonly align: "center" | "end" | "start";
  readonly font: PDFFont;
  readonly size: number;
  readonly isMuted?: boolean;
}

export interface TextBoxInterface {
  readonly left: number;
  readonly width: number;
  readonly y: number;
}

const toVisualText = (text: string): string =>
  ArabicPattern.test(text)
    ? text.replaceAll(LeftToRightRunPattern, (run) => Array.from(run).toReversed().join(""))
    : text;

export class PrintableTextWriter {
  private readonly textWidths = new Map<string, number>();

  constructor(
    private readonly document: PDFDocument,
    private readonly isRightToLeft: boolean,
  ) {}

  writeText(
    page: PDFPage,
    text: string,
    { box, style }: { readonly box: TextBoxInterface; readonly style: TextStyleInterface },
  ): void {
    const freeWidth = box.width - this.measureText(text, style);
    const isAtRight = (style.align === "end") !== this.isRightToLeft;
    const offset = style.align === "center" ? freeWidth / 2 : Number(isAtRight) * freeWidth;

    page.drawText(toVisualText(text), {
      x: box.left + offset,
      y: box.y,
      size: style.size,
      font: style.font,
      color: style.isMuted === true ? GRAY : BLACK,
    });
  }

  measureText(text: string, { font, size }: TextStyleInterface): number {
    const key = `${font.name}/${size}/${text}`;
    const width = this.textWidths.get(key) ?? font.widthOfTextAtSize(text, size);

    this.textWidths.set(key, width);

    return width;
  }

  linkToPage(page: PDFPage, box: TextBoxInterface, target: PDFPage): void {
    this.addLink(page, box, {
      name: "Dest",
      value: this.document.context.obj([target.ref, "Fit"]),
    });
  }

  linkToSite(page: PDFPage, box: TextBoxInterface): void {
    const action = this.document.context.obj({ Type: "Action", URI: PDFString.of(SITE_ORIGIN) });

    action.set(PDFName.of("S"), PDFName.of("URI"));
    this.addLink(page, box, { name: "A", value: action });
  }

  private addLink(
    page: PDFPage,
    { left, width, y }: TextBoxInterface,
    { name, value }: { readonly name: string; readonly value: PDFObject },
  ): void {
    const { context } = this.document;
    const annotation = context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: [left, y - LINK_DESCENT, left + width, y + LINK_ASCENT],
      Border: [0, 0, 0],
    });

    annotation.set(PDFName.of(name), value);
    page.node.addAnnot(context.register(annotation));
  }
}

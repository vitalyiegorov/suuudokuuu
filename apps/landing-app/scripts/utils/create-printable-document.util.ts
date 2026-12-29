import { readFileSync } from "node:fs";

import * as fontkit from "@pdf-lib/fontkit";
import { PDFDocument, ReadingDirection, StandardFonts } from "pdf-lib";

import { isDefined } from "@rnw-community/shared";

import { SITE_NAME } from "../../src/@generic/constant/site-name.constant.ts";
import { SITE_ORIGIN } from "../../src/@generic/constant/site-origin.constant.ts";
import { RIGHT_TO_LEFT_LOCALES } from "../../src/i18n/constant/right-to-left-locales.constant.ts";
import { PRINTABLE_PAGE } from "../../src/printable/constant/printable-page.constant.ts";
import { computePrintableGridPlacements } from "../../src/printable/util/compute-printable-grid-placements.util.ts";

import { addPrintableOutline } from "./add-printable-outline.util.ts";
import { drawPrintableGrids } from "./draw-printable-grid.util.ts";
import { GRAY, PrintableTextWriter } from "./printable-text-writer.util.ts";

import type { PrintableGridPlacementInterface } from "../../src/printable/interface/printable-grid-placement.interface.ts";
import type { GridFontsInterface } from "./draw-printable-grid.util.ts";
import type { TextBoxInterface } from "./printable-text-writer.util.ts";
import type {
  PrintableCoverInterface,
  PrintableDocumentInterface,
  PrintableSectionInterface,
} from "./printable-document.interface.ts";
import type { PDFFont, PDFPage } from "pdf-lib";

const EMBEDDED_FONTS = new Map([
  [
    "ar",
    {
      regular: readFileSync(
        require.resolve("@expo-google-fonts/almarai/400Regular/Almarai_400Regular.ttf"),
      ),
      bold: readFileSync(require.resolve("@expo-google-fonts/almarai/700Bold/Almarai_700Bold.ttf")),
    },
  ],
  [
    "uk",
    {
      regular: readFileSync(
        require.resolve("@expo-google-fonts/roboto/400Regular/Roboto_400Regular.ttf"),
      ),
      bold: readFileSync(require.resolve("@expo-google-fonts/roboto/700Bold/Roboto_700Bold.ttf")),
    },
  ],
]);
const {
  FOOTER_BASELINE,
  HEADER_BASELINE,
  HEIGHT: PAGE_HEIGHT,
  LABEL_HEIGHT,
  MARGIN: PAGE_MARGIN,
  WIDTH: PAGE_WIDTH,
} = PRINTABLE_PAGE;
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_MARGIN * 2;
const HEADER_FONT_SIZE = 10;
const LABEL_FONT_SIZE = 10;
const LARGE_PRINT_LABEL_FONT_SIZE = 13;
const LARGE_PRINT_GRID_SIZE = 280;
const FOOTER_FONT_SIZE = 9;
const COVER_TITLE_FONT_SIZE = 42;
const COVER_LINE_FONT_SIZE = 14;
const COVER_LINE_HEIGHT = 22;
const COVER_GRID_SIZE = 260;
const COVER_TITLE_TOP = 150;
const COVER_LINES_GAP = 36;
const COVER_GRID_GAP = 54;
const COVER_CONTENTS_GAP = 44;
const COVER_TITLE_BASELINE = PAGE_HEIGHT - COVER_TITLE_TOP;
const COVER_CONTENTS_WIDTH = 260;
const LEADER_GAP = 8;

interface PrintableFontsInterface extends GridFontsInterface {
  readonly bold: PDFFont;
  readonly regular: PDFFont;
}

class PrintableDocumentWriter {
  private readonly pages: PDFPage[] = [];
  private readonly text: PrintableTextWriter;

  constructor(
    private readonly document: PDFDocument,
    private readonly fonts: PrintableFontsInterface,
    private readonly isRightToLeft: boolean,
  ) {
    this.text = new PrintableTextWriter(document, isRightToLeft);
  }

  write({ cover, sections }: Pick<PrintableDocumentInterface, "cover" | "sections">): void {
    const pageCount = sections.reduce(
      (total, { grids, gridsPerPage }) => total + Math.ceil(grids.length / gridsPerPage),
      isDefined(cover) ? 1 : 0,
    );

    this.pages.push(
      ...Array.from({ length: pageCount }, () => this.document.addPage([PAGE_WIDTH, PAGE_HEIGHT])),
    );

    if (isDefined(cover)) {
      this.writeCover(cover);
    }

    sections.reduce(
      (pageIndex, section) => this.writeSection(section, pageIndex),
      isDefined(cover) ? 1 : 0,
    );
  }

  private writeCover({ contents, grid, lines, title }: PrintableCoverInterface): void {
    const page = this.getPage(0);
    const box = { left: PAGE_MARGIN, width: CONTENT_WIDTH };
    const titleSize = Math.min(
      COVER_TITLE_FONT_SIZE,
      (COVER_TITLE_FONT_SIZE * CONTENT_WIDTH) /
        this.fonts.bold.widthOfTextAtSize(title, COVER_TITLE_FONT_SIZE),
    );
    const gridTop =
      COVER_TITLE_BASELINE - COVER_GRID_GAP - lines.length * COVER_LINE_HEIGHT - LABEL_HEIGHT;
    const placement = {
      x: (PAGE_WIDTH - COVER_GRID_SIZE) / 2,
      top: gridTop,
      size: COVER_GRID_SIZE,
    };

    this.text.writeText(page, title, {
      box: { ...box, y: COVER_TITLE_BASELINE },
      style: { align: "center", font: this.fonts.bold, size: titleSize },
    });
    lines.forEach((line, index) => {
      this.text.writeText(page, line, {
        box: { ...box, y: COVER_TITLE_BASELINE - COVER_LINES_GAP - index * COVER_LINE_HEIGHT },
        style: {
          align: "center",
          font: this.fonts.regular,
          size: COVER_LINE_FONT_SIZE,
          isMuted: true,
        },
      });
    });
    drawPrintableGrids(page, [{ digits: grid.digits, givens: grid.givens, placement }], this.fonts);
    this.writeGridLabels(page, placement, grid);
    contents.forEach(({ detail, label, pageNumber }, index) => {
      const row = {
        left: (PAGE_WIDTH - COVER_CONTENTS_WIDTH) / 2,
        width: COVER_CONTENTS_WIDTH,
        y: gridTop - COVER_GRID_SIZE - COVER_CONTENTS_GAP - index * COVER_LINE_HEIGHT,
      };

      const labelStyle = { align: "start", font: this.fonts.bold, size: 12 } as const;
      const detailStyle = {
        align: "end",
        font: this.fonts.regular,
        size: 12,
        isMuted: true,
      } as const;

      this.text.writeText(page, label, { box: row, style: labelStyle });
      this.text.writeText(page, detail, { box: row, style: detailStyle });
      this.drawLeader(page, row, {
        end: this.text.measureText(detail, detailStyle),
        start: this.text.measureText(label, labelStyle),
      });
      this.text.linkToPage(page, row, this.getPage(pageNumber - 1));
    });
    this.writeSiteLink(page);
  }

  private drawLeader(
    page: PDFPage,
    { left, width, y }: TextBoxInterface,
    textWidths: { readonly end: number; readonly start: number },
  ): void {
    const [leftText, rightText] = this.isRightToLeft
      ? [textWidths.end, textWidths.start]
      : [textWidths.start, textWidths.end];

    page.drawLine({
      start: { x: left + leftText + LEADER_GAP, y: y + 1 },
      end: { x: left + width - rightText - LEADER_GAP, y: y + 1 },
      thickness: 1,
      color: GRAY,
      dashArray: [1, 4],
    });
  }

  private writeSection(
    { gridsPerPage, grids, heading, title }: PrintableSectionInterface,
    firstPageIndex: number,
  ): number {
    const placements = computePrintableGridPlacements(gridsPerPage, this.isRightToLeft);

    const nextPageIndex = firstPageIndex + Math.ceil(grids.length / gridsPerPage);

    this.pages.slice(firstPageIndex, nextPageIndex).forEach((page, index) => {
      const pageGrids = placements.flatMap((placement, offset) => {
        const grid = grids[index * gridsPerPage + offset];

        return isDefined(grid) ? [{ grid, placement }] : [];
      });

      drawPrintableGrids(
        page,
        pageGrids.map(({ grid: { digits, givens }, placement }) => ({ digits, givens, placement })),
        this.fonts,
      );
      pageGrids.forEach(({ grid, placement }) => {
        this.writeGridLabels(page, placement, grid);
      });
      this.writePageFrame(page, { heading, pageNumber: firstPageIndex + index + 1, title });
    });

    return nextPageIndex;
  }

  private writeGridLabels(
    page: PDFPage,
    { size, top, x }: PrintableGridPlacementInterface,
    { label, linkedPage, note }: PrintableSectionInterface["grids"][number],
  ): void {
    const fontSize = size > LARGE_PRINT_GRID_SIZE ? LARGE_PRINT_LABEL_FONT_SIZE : LABEL_FONT_SIZE;
    const box = { left: x, width: size, y: top + LABEL_HEIGHT - LABEL_FONT_SIZE };
    const labelStyle = { align: "start", font: this.fonts.bold, size: fontSize } as const;
    const noteStyle = {
      align: "end",
      font: this.fonts.regular,
      size: fontSize - 1,
      isMuted: true,
    } as const;
    const textWidth =
      this.text.measureText(label, labelStyle) +
      this.text.measureText(note ?? "", noteStyle) +
      LEADER_GAP;
    const scale = Math.min(1, size / textWidth);

    this.text.writeText(page, label, {
      box,
      style: { ...labelStyle, size: labelStyle.size * scale },
    });

    if (isDefined(note) && isDefined(linkedPage)) {
      this.text.writeText(page, note, {
        box,
        style: { ...noteStyle, size: noteStyle.size * scale },
      });
      this.text.linkToPage(page, box, this.getPage(linkedPage - 1));
    }
  }

  private writePageFrame(
    page: PDFPage,
    {
      heading,
      pageNumber,
      title,
    }: { readonly heading: string; readonly pageNumber: number; readonly title: string },
  ): void {
    const box = { left: PAGE_MARGIN, width: CONTENT_WIDTH, y: HEADER_BASELINE };

    this.text.writeText(page, title, {
      box,
      style: { align: "start", font: this.fonts.bold, size: HEADER_FONT_SIZE },
    });
    this.text.writeText(page, heading, {
      box,
      style: { align: "end", font: this.fonts.regular, size: HEADER_FONT_SIZE, isMuted: true },
    });
    this.text.writeText(page, String(pageNumber), {
      box: { ...box, y: FOOTER_BASELINE },
      style: { align: "end", font: this.fonts.bold, size: FOOTER_FONT_SIZE },
    });
    this.writeSiteLink(page);
  }

  private writeSiteLink(page: PDFPage): void {
    const box = { left: PAGE_MARGIN, width: CONTENT_WIDTH, y: FOOTER_BASELINE };

    this.text.writeText(page, `${SITE_NAME} · ${SITE_ORIGIN.replace("https://", "")}`, {
      box,
      style: {
        align: "start",
        font: this.fonts.regular,
        size: FOOTER_FONT_SIZE,
        isMuted: true,
      },
    });
    this.text.linkToSite(page, box);
  }

  private getPage(pageIndex: number): PDFPage {
    const page = this.pages[pageIndex];

    if (!isDefined(page)) {
      throw new RangeError(`The printable document has no page ${pageIndex + 1}`);
    }

    return page;
  }
}

export const createPrintableDocument = async ({
  bookmarks,
  cover,
  locale,
  sections,
  title,
}: PrintableDocumentInterface): Promise<PDFDocument> => {
  const document = await PDFDocument.create();
  const isRightToLeft = RIGHT_TO_LEFT_LOCALES.includes(locale);
  const { bold, regular } = EMBEDDED_FONTS.get(locale) ?? {
    bold: StandardFonts.HelveticaBold,
    regular: StandardFonts.Helvetica,
  };

  document.registerFontkit(fontkit);
  document.setTitle(title, { showInWindowTitleBar: true });
  document.setAuthor(SITE_NAME);
  document.setLanguage(locale);

  if (isRightToLeft) {
    document.catalog.getOrCreateViewerPreferences().setReadingDirection(ReadingDirection.R2L);
  }

  new PrintableDocumentWriter(
    document,
    {
      bold: await document.embedFont(bold, { subset: true }),
      regular: await document.embedFont(regular, { subset: true }),
      given: await document.embedFont(StandardFonts.HelveticaBold),
      filled: await document.embedFont(StandardFonts.Helvetica),
    },
    isRightToLeft,
  ).write({ cover, sections });
  addPrintableOutline(document, bookmarks ?? []);

  return document;
};

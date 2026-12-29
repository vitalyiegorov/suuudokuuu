"use client";

import { isDefined } from "@rnw-community/shared";
import { track } from "@vercel/analytics";
import { useState } from "react";

import { PrintableLayoutChoice } from "./printable-layout-choice.component.tsx";
import { PrintablePagePreview } from "./printable-page-preview.component.tsx";

import type { PrintableBookOptionInterface } from "../interface/printable-book-option.interface.ts";
import type { PrintableLayoutOptionInterface } from "../interface/printable-layout-option.interface.ts";
import type { PrintablePickerLabelsInterface } from "../interface/printable-picker-labels.interface.ts";
import type { PrintableLayoutType } from "../type/printable-layout.type.ts";
import type { ChangeEvent } from "react";

interface Props {
  readonly books: readonly PrintableBookOptionInterface[];
  readonly initialLayout: PrintableLayoutType;
  readonly isRightToLeft: boolean;
  readonly labels: PrintablePickerLabelsInterface;
  readonly layouts: readonly PrintableLayoutOptionInterface[];
}

export const PrintableBookPicker = ({
  books,
  initialLayout,
  isRightToLeft,
  labels,
  layouts,
}: Props) => {
  const [bookIndex, setBookIndex] = useState(0);
  const [layout, setLayout] = useState(initialLayout);

  const book = books[bookIndex];
  const pageCountLabel = layouts.find((option) => option.layout === layout)?.pageCountLabel;
  const hasLevels = books.length > 1;

  const handleLevelChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setBookIndex(Number(event.target.value));
  };

  if (!isDefined(book)) {
    return null;
  }

  const path = book.files[layout];

  const handleDownload = () => {
    track("book_downloaded", { book: book.fileName, layout });
  };

  return (
    <div className="book-picker">
      {hasLevels ? (
        <label className="book-picker__level">
          <span className="book-picker__label">{labels.level}</span>
          <select onChange={handleLevelChange} value={bookIndex}>
            {books.map((option, index) => (
              <option key={option.fileName} value={index}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <noscript className="book-picker__label">{book.label}</noscript>
      <div className="book-picker__controls">
        <fieldset className="book-picker__layouts">
          <legend className="book-picker__label">{labels.puzzlesPerPage}</legend>
          {layouts.map((option) => (
            <PrintableLayoutChoice
              isSelected={option.layout === layout}
              key={option.layout}
              onSelect={setLayout}
              option={option}
            />
          ))}
        </fieldset>
        <p className="book-picker__hint">{labels.largePrint}</p>
        <ul className="printable-download__facts">
          <li>{labels.puzzleCount}</li>
          <li>{pageCountLabel}</li>
          <li>{labels.solutions}</li>
          <li>{labels.paper}</li>
        </ul>
      </div>
      <PrintablePagePreview
        isRightToLeft={isRightToLeft}
        layout={layout}
        puzzles={book.previewPuzzles}
        title={book.title}
      />
      <div className="book-picker__actions">
        <a
          className="hero__cta book-picker__download"
          download
          href={path}
          onClick={handleDownload}
        >
          {labels.download}
        </a>
        <a className="book-picker__open" href={path}>
          {labels.open}
        </a>
      </div>
    </div>
  );
};

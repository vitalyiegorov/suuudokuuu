export const revealBoard = (board: HTMLElement | null) => {
  if (board === null) {
    return;
  }

  const firstControl =
    board.querySelector<HTMLElement>('.field-step-player [data-primary="true"]') ??
    board.querySelector<HTMLElement>('.field-cell[tabindex="0"]');
  const { bottom, top } = board.getBoundingClientRect();
  const headerHeight = Number.parseFloat(getComputedStyle(board).scrollMarginTop);

  firstControl?.focus({ preventScroll: true });

  if (top < headerHeight || bottom > window.innerHeight) {
    board.scrollIntoView();
    firstControl?.scrollIntoView({ block: "nearest" });
  }
};

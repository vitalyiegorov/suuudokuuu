/** Where a linted file sits inside the repository. */
export interface Location {
  /** `apps/web`, or `.` in a single-package repository */
  readonly workspace: string;
  /** `other` is everything outside `src/` and `test/`. */
  readonly area: "src" | "test" | "other";
  /** Path segments below `src` or `test`, or below the workspace for `other`. */
  readonly relative: readonly string[];
  /** `apps/web/src/app/page.tsx` */
  readonly repoPath: string;
}

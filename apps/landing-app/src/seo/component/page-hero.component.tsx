import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
}

export const PageHero = ({ children }: Props) => <div className="page-hero">{children}</div>;

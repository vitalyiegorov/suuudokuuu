"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { isDefined } from "@rnw-community/shared";

import type { ReactNode } from "react";

const SITE_MENU_ID = "site-menu";

interface Props {
  readonly children: ReactNode;
  readonly label: string;
}

export const SiteMenu = ({ children, label }: Props) => {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const menu = menuRef.current;

    if (isDefined(menu) && "hidePopover" in menu) {
      menu.hidePopover();
    }
  }, [pathname]);

  return (
    <>
      <button
        aria-label={label}
        className="site-header__menu-button"
        popoverTarget={SITE_MENU_ID}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path className="site-header__menu-open" d="M4 7h16M4 12h16M4 17h16" />
          <path className="site-header__menu-close" d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
      <div className="site-header__links" id={SITE_MENU_ID} popover="auto" ref={menuRef}>
        {children}
      </div>
    </>
  );
};

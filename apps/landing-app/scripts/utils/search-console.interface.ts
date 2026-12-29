import type { DateRangeInterface } from "./report-date.util.ts";

export interface SearchTotalsInterface {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

interface SearchWindowInterface {
  range: DateRangeInterface;
  totals: SearchTotalsInterface;
}

export interface SearchRowInterface extends SearchTotalsInterface {
  key: string;
}

interface SitemapStatusInterface {
  path: string;
  lastSubmitted: string;
  lastDownloaded: string;
  isPending: boolean;
  warnings: number;
  errors: number;
  submitted: number;
  indexed: number;
}

export interface ProtectedPageRowInterface {
  readonly path: string;
  readonly current: SearchTotalsInterface;
  readonly previous: SearchTotalsInterface;
  readonly needsAttention: boolean;
}

export interface SearchConsoleReportInterface {
  property: string;
  current: SearchWindowInterface;
  previous: SearchWindowInterface;
  topQueries: SearchRowInterface[];
  topPages: SearchRowInterface[];
  readonly strikingDistanceQueries: SearchRowInterface[];
  readonly lowCtrPages: SearchRowInterface[];
  readonly byLocale: SearchRowInterface[];
  readonly bySection: SearchRowInterface[];
  readonly countries: SearchRowInterface[];
  readonly devices: SearchRowInterface[];
  readonly protectedPages: ProtectedPageRowInterface[];
  sitemaps: SitemapStatusInterface[];
}

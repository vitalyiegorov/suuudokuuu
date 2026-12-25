export interface ParsedFileNameInterface {
  readonly name: string;
  /** `service` in `booking.service.ts`; `undefined` for `booking-card.tsx`. */
  readonly kind: string | undefined;
  readonly platform: string | undefined;
  readonly extension: string;
}

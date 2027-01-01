import type { KeyStrokeInterface } from "./key-stroke.interface.ts";

export interface KeyShortcutInterface extends Pick<KeyStrokeInterface, "code"> {
  readonly metaKey?: boolean;
  readonly shiftKey?: boolean;
  readonly title: string;
}

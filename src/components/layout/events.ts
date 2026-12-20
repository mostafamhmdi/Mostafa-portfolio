/** Window event used by the navbar (and mobile drawer) to ask the palette to open. */
export const PALETTE_OPEN_EVENT = 'portfolio:open-palette';

/** Window event emitted by the palette whenever it opens or closes. */
export const PALETTE_STATE_EVENT = 'portfolio:palette-state';

export interface PaletteStateDetail {
  open: boolean;
}

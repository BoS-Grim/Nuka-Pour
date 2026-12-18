/**
 * Types for the Nuka Pour game (`games/nukapour`, `storage/GAME.ts`).
 */

/**
 * Which screen is showing: 0 title, 1 pouring, 2 result, 3 game over, 4 the
 * gravestone and closing line after a super mutant ends the run.
 */
type NukaPourScreen = 0 | 1 | 2 | 3 | 4;

/** One entry of the OS page table (MODEINFO), as far as exit() reads it. */
interface NukaPourModeInfo {
  /** The mode's submenu pages, by name. */
  submenu: Record<string, PipValue>;
}

/** Pip.mode as exit() writes it. */
interface NukaPourPipMode {
  /** The current mode; exit() clears it when INV > APPS cannot be opened. */
  mode: number | null;
}

/** Pip.hideFooter: the firmware does not send its status bar to the screen while this is set. */
interface NukaPourPipFooter {
  hideFooter?: boolean;
}

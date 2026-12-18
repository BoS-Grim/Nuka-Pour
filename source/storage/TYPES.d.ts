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

/** Reads a 32-bit word of memory (here the sound DMA registers). */
declare function peek32(addr: number): number;

/**
 * SOUND: MUSIC + EFFECTS: the mixer's state (one small object, so the mixer
 * finds its names quickly; see mixOne in GAME.ts).
 */
interface NukaPourMix {
  /** The effect being mixed in (-1 none). */
  v: number;
  /** Its next piece. */
  i: number;
  /** Samples ahead of the chip the next piece belongs, at step time b. */
  d: number;
  /** The clock time the chip's step began when d was worked out (0: no piece yet). */
  b: number;
  /** The clock time before which the next piece cannot be due (0: now). */
  w: number;
  /** MIXES.BIN while it is open. */
  f?: EspruinoFile;
  /** The MIXES.BIN table: first piece and number of pieces per effect. */
  x?: Uint16Array;
  /** The last piece read, kept so its room is free for the next read. */
  r?: string | Uint8Array;
}

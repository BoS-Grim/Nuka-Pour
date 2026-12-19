// =============================================================================
//  Name: Nuka Pour
//  License: CC-BY-NC-4.0
//  Repository: https://github.com/CodyTolene/pip-boy-3000-mk-v-apps
// =============================================================================
//  Tend bar in the wasteland. Spin the left wheel to pour: spin faster to pour
//  faster, but fast pours foam up. Fill each glass to the customer's line with
//  the foam they asked for, and serve before they lose patience. Every five
//  customers a new shift starts and something gets harder. Now and then a
//  super mutant comes in: fill his glass to the top, and do not get it wrong.
//
//  This file is loaded a few functions at a time by the launcher (APP.ts), so
//  it must not declare a function inside another function.

(function (): void {
  if (Pip.removeSubmenu) Pip.removeSubmenu();
  delete Pip.removeSubmenu;
  if (Pip.remove) Pip.remove();
  delete Pip.remove;

  let G: Graphics | undefined = Graphics.createArrayBuffer(400, 300, 2, {
    msb: true,
    buffer: E.toArrayBuffer(E.memoryArea(0x10000000 + 32768, 30000)),
  });
  G.flip = (): void => {
    if (G) Pip.blitImage(G, 40, 11);
  };

  const DIR = 'USER/NUKA_POUR';
  const BEST_FILE = 'USER/NUKA_POUR/BEST.TXT';
  // Background music: 16 kHz mono IMA ADPCM WAV, streamed from the SD card
  // (never loaded into memory). MUSIC.TXT keeps the SOUND choice: 0 off,
  // 1 music, 2 effects, 3 music and effects (until 1.5.2 it was 1 music on,
  // 0 music off).
  const MUSIC = 'USER/NUKA_POUR/MUSIC.wav';
  const MUSIC_FILE = 'USER/NUKA_POUR/MUSIC.TXT';
  // Sound effects (1.6.0, Astra's set 06), 16 kHz mono WAVs streamed from
  // the card like the music. The Pip-Boy plays one stream at a time, so
  // they take the music's place: SOUND is MUSIC, EFFECTS or OFF. By index:
  // 0 glass set down, 1 bottle opened, 2-5 pour loops (slow, steady, fast,
  // thick foam), 6 thin and 7 thick head after the pour, 8 knock on the bar,
  // 9 spill, 10 the glass sliding to the customer, 11 caps paid, 12 the
  // cash register for a perfect pour, 13 rejected, 14 end of a shift, 15 the
  // run is over (three strikes or a super mutant; 1.6.1, played with the
  // music too). SL is each one's length in hundredths of a second.
  const SN = [
    'GLASS',
    'OPEN',
    'SLOW',
    'STEADY',
    'FAST',
    'FROTH',
    'TAIL',
    'SETTLE',
    'KNOCK',
    'SPILL',
    'SERVE',
    'CAPS',
    'PERFECT',
    'REJECT',
    'SHIFT',
    'OVER',
  ];
  const SL = [
    50, 55, 265, 205, 185, 170, 74, 210, 50, 73, 123, 195, 178, 75, 123, 330,
  ];
  // The spoken closing line, played after a super mutant ends the run.
  const WAR = 'USER/NUKA_POUR/WAR.wav';
  // SOUND: MUSIC + EFFECTS (1.7.0). The music streams as with MUSIC and the
  // effects are mixed into it (Pip.audioStartVar with overlap), which adds a
  // sound to the music already waiting to play, from the next step the
  // sound chip takes (it takes 1024 samples at a time, a step of 62.7 ms).
  // MIXES.BIN holds each effect (not OVER) cut into pieces of 4608 samples,
  // one every 4096, crossfading over the 512 where they overlap, as IMA
  // ADPCM in blocks of 20 bytes (33 samples), which the firmware decodes
  // itself. A game tick can take 80 ms or more, so no tick can be sure to
  // land in a given step: instead a piece goes in up to 0.18 s before it is
  // due, after as many silent blocks as put it where it belongs (to within
  // 16 samples). Each piece is stored behind 91 silent blocks, so silence
  // and piece are one read from the card, with no copying. The steps taken
  // since the effect began come from the clock and DMA_N, the chip's count
  // through the step playing. A one-shot's first piece starts at once and
  // its last has no fade-out; the pour loops go round and round, and every
  // other piece ends in a fade-out, so an effect that is cut short fades
  // away by itself. Its peaks are turned down so that music and effect
  // added together stay below full scale. The file starts with 64 bytes:
  // per effect its first piece and number of pieces (16-bit numbers).
  const MIXES = 'USER/NUKA_POUR/MIXES.BIN';
  // The sound chip's DMA (stream 4 of DMA1): its control register (bit 0 is
  // on while sound plays) and its count of what is left of the step playing
  // (2048 at the start of a step down to 0).
  const DMA_C = 0x40026070;
  const DMA_N = 0x40026074;
  // The mixer below writes its numbers out and is kept short: Espruino
  // reads a function's text every time it runs it, and looks a name up by
  // searching the scope it is in (this game's is large). A step of the
  // sound chip is 0.0627 s (1024 samples at the 16331 Hz it really runs at
  // for 16 kHz; 0.0000306 s per count of DMA_N); a piece is 140 blocks of
  // 20 bytes (33 samples) behind 91 silent ones (3003 samples), 4620 bytes
  // in all; pieces are 4096 samples apart; the ring holds at least 13568.
  // Every piece is read whole (4620 bytes) and the silence not wanted is
  // skipped. The firmware mixes only data that lies in one piece of memory,
  // so the last piece read is kept (mxs.r) and let go just before the next
  // read, which then finds that room free.

  // The pictures (see "pictures" below): icons, glasses and bottle poses in
  // one file, the customers' faces in another. Neither is ever loaded whole.
  const ART = 'USER/NUKA_POUR/ART.BIN';
  const FACES = 'USER/NUKA_POUR/FACES.BIN';
  // Where each picture of ART.BIN starts and how long it is: the cap icon,
  // the wheel icon, the tall glass, the short glass, bottle poses 0 to 3.
  const AO = [0, 171, 414, 4386, 6441, 10152, 13863, 17574];
  const AL = [171, 243, 3972, 2055, 3711, 3711, 3711, 3711];
  // Glass: centre x and the lowest row inside it. `gh` is 150 for the tall
  // glass and 76 for the short one (GH is the tall one); on screen they hold
  // 129 and 64 rows of drink.
  const GX = 270;
  const GB = 254;
  const GH = 150;
  // The bottle's mouth in each pose (stopped, slow, steady, fast) and how
  // wide the stream is.
  const LX = [262, 265, 268, 270];
  const LY = [66, 84, 96, 101];
  const SW = [0, 2, 3, 6];
  // Dimples in the foam: x (for a glass 46 wide inside) and rows below the top.
  const PIT = [-33, 9, -13, 7, 8, 10, 26, 7, -22, 17, 20, 17, -3, 19, 12, 30];

  let NAMES: string[] | undefined = [
    'RAIDER',
    'GHOUL',
    'SETTLER',
    'SCRIBE',
    'SUPER MUTANT',
    'VAULT DWELLER',
    'MINUTEMAN',
    'CARAVANER',
    'SYNTH',
    'SCAVVER',
  ];
  const FOAM = ['NO FOAM', 'A LITTLE FOAM', 'EXTRA FOAM'];

  const TITLE: NukaPourScreen = 0;
  const PLAY: NukaPourScreen = 1;
  const RESULT: NukaPourScreen = 2;
  const OVER: NukaPourScreen = 3;
  // Killed by a super mutant: the gravestone, then the closing screen.
  const DEAD: NukaPourScreen = 4;

  let screen: NukaPourScreen = TITLE,
    menu = 0,
    caps = 0,
    best = 0,
    newBest = false,
    strikes = 0,
    served = 0,
    who = 0,
    want = 0,
    line = 70,
    liquid = 0,
    foam = 0,
    speed = 0,
    patience = 1,
    patienceMax = 300,
    // Customers met this run, and the shift that puts them in (five each).
    seen = 0,
    shift = 1,
    // This customer's glass height, how far off the line still scores, how
    // fizzy the stock is (0-3), and whether the line fades once you pour.
    gh = 150,
    tolOk = 8,
    tolBest = 3,
    fizz = 0,
    blind = false,
    fade = 0,
    // Super mutant: mut is true while one is at the bar, mutAt is which
    // customer of the run he will be (0 if none this shift), and dead is set
    // by a strike from him: the run ends there.
    // The serving screen is drawn piece by piece: `full` asks for all of it,
    // `pose` is the bottle pose on screen (-1 none) and poseAt when it came,
    // `face` the customer picture on screen (-1 none), `segs` the patience
    // boxes on screen. react is the customer's mood (0 idle, 2 talking,
    // 3 impatient, 4 happy, 5 angry) and reactAt when it began.
    full = true,
    pose = -1,
    poseAt = 0,
    face = -1,
    segs = -1,
    // The glass: top0 is the highest row with drink or foam on screen (0 when
    // the glass picture itself must be drawn first), ld and lh the rows of
    // drink and foam last drawn, hid whether the fading line is hidden, and
    // bub counts ticks for the bubbles.
    // The pour moves once every `every` seconds; stepAt is when it last did.
    every = 0.1,
    stepAt = 0,
    top0 = 0,
    ld = -1,
    lh = -1,
    hid = false,
    bub = 0,
    react = 0,
    reactAt = 0,
    glassK = -1,
    capI: string | undefined,
    wheelI: string | undefined,
    glassI: string | undefined,
    mut = false,
    mutAt = 0,
    dead = false,
    // The closing screen: 0 not up, 1 the first line is showing, 2 both are.
    last = 0,
    lastAt = 0,
    // Gravestone scene: gv is 0 off, 1 playing, 2 finished (all the words are
    // up), 3 the plain stone (art missing). gvAt when it started, gvN the last
    // step drawn, gvO the picture row at the top of the screen (-1 before the
    // first draw), gvB how many crow frames are done.
    gv = 0,
    gvAt = 0,
    gvN = -1,
    gvO = -1,
    gvB = 0,
    gvF: EspruinoFile | undefined,
    gvL: number[] | undefined,
    paused = false,
    // The pause menu: 0 RESUME, 1 EXIT TO APPS, and when it opened.
    pauseSel = 0,
    pauseAt = 0,
    playWas = false,
    msg = '',
    msg2 = '',
    lastKnob = 0,
    // SOUND: 0 off, 1 music, 2 effects, 3 music and effects; sfxOk when the
    // effects are on the card, MX the MIXES.BIN table (first piece and number
    // of pieces per effect) when it is too. With MUSIC + EFFECTS the mixer
    // keeps its state in mxs (see NukaPourMix).
    // The effect playing is sCur (-1 none) until sEnd (the clock time
    // it ends; a pour loop never ends), sLoop the pour loop that should be
    // playing (-1 none) and sBand the pour speed it was chosen for (0 stopped
    // to 3 fast) since sBandAt. sQ holds effects waiting their turn: pairs
    // of an index and the gap in ms after the one before. knocked: the knock
    // on the bar was used for this customer.
    sound = 1,
    sfxOk = false,
    MX: Uint16Array | undefined,
    mxs: NukaPourMix = { v: -1, i: 0, d: 0, b: 0, w: 0 },
    sCur = -1,
    sEnd = 0,
    sLoop = -1,
    sBand = 0,
    sBandAt = 0,
    sQ: number[] = [],
    knocked = false,
    musicCheck = 0,
    flipInterval: number | undefined,
    resultTimeout: number | undefined,
    exitTimeout: number | undefined,
    // Set by exit(): unhook() then leaves the screen as it is.
    keep = false;

  // Reused point buffer for polygons (no allocation while drawing).
  let P: Int16Array | undefined = new Int16Array(8);
  // Small 1-bit pictures for the pour (1.7.0): the foam's notches (TN) and
  // dimples (TD their top rows, TE their bottom rows) for a foam top tw
  // pixels either side of the middle, and
  // the customer's dashed line (TL) for a line dw either side. One picture
  // draws in about a sixth of the time of the rectangles it replaces.
  let TN: GraphicsImageObject | undefined,
    TD: GraphicsImageObject | undefined,
    TE: GraphicsImageObject | undefined,
    TL: GraphicsImageObject | undefined,
    tw = -1,
    dw = -1;

  // A 1-bit picture of what d draws on a w x h Graphics (unset bits are
  // left as they are when it is drawn).
  function pic1(
    w: number,
    h: number,
    d: (g: Graphics) => void,
  ): GraphicsImageObject {
    const g = Graphics.createArrayBuffer(w, h, 1, { msb: true });
    d(g);
    const im = g.asImage('object') as GraphicsImageObject;
    im.transparent = 0;
    return im;
  }

  // The foam's pictures for a top w pixels either side of the middle: seven
  // notches along it, eight dimples below (PIT gives where).
  function foamPics(w: number): void {
    tw = w;
    TN = pic1(2 * w + 1, 2, (g) => {
      for (let i = 1; i < 8; i++) {
        const x = Math.round((i * (2 * w + 1)) / 8);
        g.fillRect(x, 0, x + 1, 1);
      }
    });
    for (let r = 0; r < 2; r++) {
      const im = pic1(2 * w + 2, 32, (g) => {
        for (let i = 0; i < 16; i += 2) {
          const x = w + Math.round((PIT[i] * w) / 46);
          g.fillRect(x, PIT[i + 1] + r, x + 1, PIT[i + 1] + r);
        }
      });
      if (r) TE = im;
      else TD = im;
    }
  }

  // ------------------------------------------------------------ effects
  // Start effect n now (the pour loops repeat until stopped).
  function sPlay(n: number): void {
    if (sound < 2) return;
    sCur = n;
    if (sound === 3) {
      // Mixed into the music, from now.
      sHalt();
      sEnd = n > 1 && n < 6 ? Infinity : getTime() + SL[n] / 100 + 0.05;
      if (MX && MX[n * 2 + 1]) {
        mxs.v = n;
        mxs.x = MX;
        mxs.i = mxs.d = mxs.b = mxs.w = 0;
        mixOne(mxs);
      }
      return;
    }
    try {
      Pip.audioStart(DIR + '/' + SN[n] + '.wav', { repeat: n > 1 && n < 6 });
      // (getTime() is the date in seconds, about 1.8e9: a loop's end is
      // Infinity, not a large number.)
      sEnd = n > 1 && n < 6 ? Infinity : getTime() + SL[n] / 100 + 0.05;
    } catch (e) {
      // Missing file: carry on silently with whatever comes next.
      sEnd = 0;
    }
  }

  // Queue effect n to follow what is playing, gap ms after it ends.
  function sAdd(n: number, gap: number): void {
    if (sound >= 2) sQ.push(n, gap);
  }

  // Silence, and forget anything waiting.
  function sStop(): void {
    sHalt();
    sCur = -1;
    sEnd = 0;
    sLoop = -1;
    sQ = [];
  }

  // Stop the effect playing: with EFFECTS the audio; with MUSIC + EFFECTS
  // the music plays on, and the pieces already mixed in play out and fade.
  function sHalt(): void {
    if (sound === 2 && sCur >= 0) Pip.audioStop();
    mxs.v = -1;
  }

  // MUSIC + EFFECTS, on every tick: put the effect's next piece in once it
  // is due within 0.18 s, silence in front. Until then a tick only looks at
  // the clock.
  function mixTick(): void {
    const m = mxs;
    if (m.v >= 0 && getTime() >= m.w) mixOne(m);
  }

  // Put effect m.v's next piece in if it is due (see MIXES above).
  function mixOne(m: NukaPourMix): void {
    const pk = peek32;
    const x = m.x;
    if (!x || !(pk(0x40026070) & 1)) return;
    // When the chip's step began, from its count through the step.
    const n0 = pk(0x40026074);
    const b = getTime() - (2048 - n0) * 0.0000306;
    const e = m.v;
    const n = x[e * 2 + 1];
    const once = e < 2 || e > 5;
    // How far ahead of the chip the piece belongs, in samples (counted from
    // the last piece). A piece already late is left out.
    let d = m.b ? m.d - (((b - m.b) / 0.0627 + 0.5) | 0) * 1024 : 0;
    m.b = b;
    while (d < 0) {
      m.i++;
      d += 4096;
    }
    m.d = d;
    if (once && m.i >= n) {
      m.v = -1;
      return;
    }
    if (d > 3003) {
      m.w = b + (d - 3003) / 16331 - 0.02;
      return;
    }
    // Silent blocks in front, and only into music that is queued (a part
    // past it would be played after the music instead of over it).
    let k = (d / 33 + 0.5) | 0;
    const P = Pip;
    if ((k + 140) * 33 > 13568 - P.audioGetFree()) return;
    const EE = E;
    const f = m.f || (m.f = EE.openFile(MIXES, 'r'));
    // Everything the read needs is made before the room is let go (1.7.3):
    // even a new name takes a block, and it would come out of the room,
    // which is then one block too short and the piece comes back in pieces.
    const at = 64 + (x[e * 2] + (m.i++ % n)) * 4620;
    let c: string | Uint8Array | undefined;
    m.r = undefined;
    f.seek(at);
    c = f.read(4620);
    // In pieces (1.7.3): the room let go was not found again. Tidy the memory
    // (about 6 ms) and read once more, so one bad read does not leave the
    // effects silent for the rest of the game.
    if (c && !EE.getAddressOf(c, true)) {
      c = undefined;
      process.memory();
      f.seek(at);
      c = f.read(4620);
    }
    m.d = d + 4096;
    m.w = b + (d + 1093) / 16331 - 0.02;
    if (once && m.i >= n) m.v = -1;
    // The chip took a step while it was read: 31 silent blocks less.
    if (pk(0x40026074) > n0) k -= 31;
    // A piece in one piece is kept as the room even when it came too late to
    // play (1.7.3), so the room is not lost.
    if (c && EE.getAddressOf(c, true)) {
      m.r = c;
      if (k >= 0)
        P.audioStartVar(new Uint8Array(EE.toArrayBuffer(c), (91 - k) * 20), {
          overlap: true,
          encoding: 'adpcm',
          blockAlign: 20,
        });
    }
  }

  // A payout, a spill or a rejection is playing: nothing cuts it off but
  // the next serve.
  function sBusy(t: number): boolean {
    return sCur > 8 && sCur < 14 && t < sEnd;
  }

  // On every tick: start what waits in the queue once the channel is free,
  // and keep the pour loop in step with the pour.
  function sTick(t: number): void {
    if (sound < 2) return;
    const pouring = screen === PLAY && !paused;
    // The speed band, as the bottle shows it: 0 stopped, 1 slow, 2 steady,
    // 3 fast. It goes up at once and down only after 0.4 s in the lower
    // band, so a hand that turns at an even pace does not flick the sound
    // between two loops on every detent.
    const b = !pouring
      ? 0
      : speed <= 0.3
        ? 0
        : speed > 3.6
          ? 3
          : speed > 1.8
            ? 2
            : 1;
    if (b > sBand || (b < sBand && t - sBandAt > 0.4) || !pouring) sBand = b;
    if (b >= sBand) sBandAt = t;
    // A fast pour building a thick head (over 35% of the line) turns to the
    // foam loop, and back below 23%.
    let L = sBand ? sBand + 1 : -1;
    if (sBand === 3 && foam * 100 > line * (sLoop === 5 ? 23 : 35)) L = 5;
    if (!pouring && sLoop >= 0) {
      // Paused or left the bar: just stop.
      sHalt();
      sCur = sLoop = -1;
      sEnd = 0;
    } else if (L !== sLoop && !sBusy(t)) {
      if (L >= 0) {
        // A pour starts or changes: the glass and bottle sounds still
        // waiting are no longer wanted.
        sQ = [];
        sPlay(L);
      } else {
        // The flow stops: a short tail for a thin head, the long settle for
        // a thick one.
        sHalt();
        sPlay(foam > 15 ? 7 : 6);
      }
      sLoop = L;
    }
    if (sQ.length && sLoop < 0 && t >= sEnd + sQ[1] / 1000) {
      const n = sQ[0];
      sQ = sQ.slice(2);
      sPlay(n);
    }
    if (sound === 3) mixTick();
  }

  // The run is over: the closing sting, with effects or music (not with
  // OFF). now: at once (the gravestone); otherwise after the rejection that
  // is still playing (three strikes).
  function sting(now: boolean): void {
    if (sound === 2) {
      if (now) {
        sStop();
        sPlay(15);
      } else sAdd(15, 70);
    } else if (sound) {
      // The music stops for it and comes back by itself afterwards. It
      // follows the music already queued (about a second), so with MUSIC +
      // EFFECTS the rejection mixed into that is heard first.
      if (now) sHalt();
      try {
        Pip.audioStart(DIR + '/OVER.wav');
      } catch (e) {
        // Not on the card: the music just plays on.
      }
    }
  }

  // Start or stop the music loop. With MUSIC + EFFECTS the effects are
  // mixed into it; with EFFECTS they play on their own (the Pip-Boy plays
  // one audio stream at a time).
  function music(): void {
    sHalt();
    Pip.audioStop();
    sCur = sLoop = -1;
    sEnd = 0;
    sQ = [];
    if (mxs.f) mxs.f.close();
    mxs.f = undefined;
    // The room for the pieces, taken while memory is in one piece. A room
    // already in one piece is kept (1.7.3): taking a new one while the old
    // was held needed a second unbroken 4620 bytes, which after a run (the
    // gravestone scene's pictures) was often not there; the room came back
    // in pieces, so did every piece read after it, and the effects stayed
    // silent until the game was closed. Memory let go is only found again
    // as one piece once it has been tidied, so tidy (a quick clean-up, not a
    // defrag) before taking a new room.
    const R = mxs.r;
    if (sound !== 3) mxs.r = undefined;
    else if (!R || !E.getAddressOf(R, true)) {
      mxs.r = undefined;
      process.memory();
      mxs.r = new Uint8Array(4620);
    }
    if (sound !== 1 && sound !== 3) return;
    try {
      Pip.audioStart(MUSIC, { repeat: true });
    } catch (e) {
      // No music file: play on without it.
    }
  }

  // Wheel click sounds would cut the music or an effect off, so they only
  // play with effects on, and never while pouring.
  function click(knob: number, dir: number): void {
    if (sound !== 2 || (screen === PLAY && !paused) || getTime() < sEnd) return;
    if (knob === 1) Pip.knob1Click(dir);
    else Pip.knob2Click(dir);
  }

  function loadBest(): void {
    let m = '';
    try {
      m = require('fs').readFileSync(MUSIC_FILE) || '';
    } catch (e) {
      m = ''; // First run.
    }
    // The effects are optional: without them on the card SOUND skips EFFECTS
    // and MUSIC + EFFECTS, and without MIXES.BIN, MUSIC + EFFECTS.
    try {
      sfxOk = !!require('fs').statSync(DIR + '/GLASS.wav');
    } catch (e) {
      sfxOk = false;
    }
    MX = undefined;
    if (sfxOk) {
      try {
        const f = E.openFile(MIXES, 'r');
        const h = f.read(64);
        f.close();
        if (typeof h === 'string' && h.length === 64) {
          MX = new Uint16Array(32);
          for (let i = 0; i < 32; i++)
            MX[i] = h.charCodeAt(i * 2) + h.charCodeAt(i * 2 + 1) * 256;
        }
      } catch (e) {
        MX = undefined;
      }
    }
    // First run: music and effects when they are on the card, else music.
    sound = m === '0' ? 0 : m === '2' ? 2 : m === '3' ? 3 : m ? 1 : MX ? 3 : 1;
    if (sound === 2 && !sfxOk) sound = 1;
    if (sound === 3 && !MX) sound = 1;
    try {
      const s = require('fs').readFileSync(BEST_FILE);
      best = s ? parseInt(s, 10) || 0 : 0;
    } catch (e) {
      best = 0; // No save yet, or no SD card: start from zero.
    }
  }

  function saveBest(): void {
    try {
      try {
        require('fs').mkdir(DIR);
      } catch (e) {
        // Folder already exists.
      }
      require('fs').writeFileSync(BEST_FILE, '' + best);
    } catch (e) {
      // No SD card: the best score just isn't kept.
    }
  }

  // How hard the current shift is: 0 on shift 1, up to 5 from shift 6.
  function level(): number {
    return Math.min(5, shift - 1);
  }

  function nextCustomer(): void {
    seen++;
    shift = 1 + Math.floor((seen - 1) / 5);
    const l = level();
    // Each shift has a 15 in 100 chance of one super mutant, as its second
    // to fifth customer. Nobody else is ever a super mutant.
    if (seen % 5 === 1)
      mutAt =
        Math.random() * 100 < 15 ? seen + 1 + Math.floor(Math.random() * 4) : 0;
    mut = seen === mutAt;
    who = Math.floor(Math.random() * 9);
    if (who > 3) who++;
    if (mut) who = 4;
    want = Math.floor(Math.random() * 3);
    // Late twists, one customer in three each: a short glass from shift 5
    // (it fills twice as fast) and a line that fades from shift 6. Once the
    // run has earned 400 caps the fading line comes for six in ten. The first
    // customer of the shift that announces a twist always brings it, so the
    // banner is never followed by a shift without one (with plain chance,
    // one shift 5 in eight had no short glass at all).
    const intro = seen % 5 === 1 ? shift : 0;
    gh =
      intro === 5 || (l > 3 && intro !== 6 && Math.random() < 0.34) ? 76 : GH;
    blind =
      intro === 6 || (l > 4 && Math.random() * 100 < (caps < 400 ? 34 : 60));
    // Lines start in the middle of the glass (50..85) and spread a little
    // further down and up each shift, to 25..93.
    const lo = gh < GH ? 40 : 50 - 5 * l;
    const hi = gh < GH ? 85 : 85 + 2 * Math.min(4, l);
    line = lo + Math.floor(Math.random() * (hi - lo + 1));
    // A super mutant always wants it filled to the top (just under the brim,
    // so a good pour has room on both sides), and his line never fades.
    if (mut) {
      line = 96;
      blind = false;
    }
    // Margins tighten from 8 and 3 units to 4 and 2.
    tolOk = Math.max(4, 8 - l);
    tolBest = l < 2 ? 3 : 2;
    // From shift 3 the stock gets fizzier: more of every pour turns to foam.
    fizz = Math.max(0, Math.min(3, l - 1));
    liquid = 0;
    foam = 0;
    speed = 0;
    fade = 0;
    paused = false;
    // 15s at first, down to 8s (ticks of 50ms), but never less than 1.25
    // times the quickest this order can be poured (simulated: a flat pour to
    // the line takes about 1.7 ticks a unit, a little foam 1.2, extra foam
    // 2 seconds, and each step of fizz 7 ticks more).
    patienceMax = Math.max(
      160,
      300 - served * 10,
      Math.round(
        1.25 *
          ((want === 0 ? 1.7 * line : want === 1 ? 1.2 * line : 40) + 7 * fizz),
      ),
    );
    patience = patienceMax;
    screen = PLAY;
    // The glass goes down and the bottle is opened, after any payout still
    // playing, unless the pour has started by then.
    knocked = false;
    sAdd(0, 0);
    sAdd(1, 120);
    // The customer says the order (the mouth moves for a moment), and the
    // right glass comes off the card if it is not the one already held.
    full = true;
    react = 2;
    reactAt = getTime();
    stepAt = reactAt;
    if (glassK !== (gh < GH ? 3 : 2)) {
      glassI = undefined;
      glassK = gh < GH ? 3 : 2;
      glassI = pic(ART, AO[glassK], AL[glassK]);
    }
  }

  function newRun(): void {
    caps = 0;
    strikes = 0;
    served = 0;
    seen = 0;
    newBest = false;
    dead = false;
    nextCustomer();
  }

  // ---------------------------------------------------------- pictures
  // ART.BIN holds eight pictures one after another, each an image string
  // (width, height, 2, then 2-bit pixels). FACES.BIN holds the ten customers
  // in the order of NAMES, eight 72 x 80 pictures each with no header: idle,
  // blink, talking, impatient, happy, angry, mouth half open, half blink.
  // Only the glass in use and the two icons are kept in memory; a bottle
  // pose or a face is read from the card when it changes.

  // Read n bytes at `at` in a picture file, or nothing if the file is missing
  // or short (the game then draws a plain glass, no bottle and no face).
  function pic(path: string, at: number, n: number): string | undefined {
    let f: EspruinoFile | undefined, b: string | undefined;
    try {
      f = E.openFile(path, 'r');
      if (f) {
        if (at) f.skip(at);
        b = f.read(n) as string;
      }
    } catch (e) {
      // No card or no file.
    }
    if (f) f.close();
    return b && b.length === n ? b : undefined;
  }

  // Which of the customer's eight pictures to show now.
  function faceNow(): number {
    if (react > 2) return react;
    const t = Math.round((getTime() - reactAt) * 1000);
    if (react === 2) {
      // Saying the order: the mouth opens and closes for 1.3 seconds.
      if (t < 1300)
        return '626062260062606600'.charCodeAt(Math.floor(t / 100) % 18) - 48;
      react = 0;
    }
    // Under three tenths of the patience left: the impatient look.
    if (screen === PLAY && patience * 10 < patienceMax * 3) return 3;
    // Otherwise idle, with a blink every four seconds or so.
    const c = (t + who * 419) % 3910;
    return c < 220 && t >= 240 ? (c < 55 || c >= 165 ? 7 : 1) : 0;
  }

  function drawFace(): void {
    if (!G) return;
    const n = faceNow();
    if (n === face) return;
    const b = pic(FACES, who * 11520 + n * 1440, 1440);
    // 72 wide, 80 tall, 2 bits a pixel.
    if (b) G.setColor(3).drawImage('\x48\x50\x02' + b, 16, 46);
    else if (face < 0) G.setColor(1).drawRect(16, 46, 87, 125);
    face = n;
  }

  // The whole serving screen from nothing: rules, icons, labels, the order.
  // The face, the bottle, the patience boxes and the glass follow from
  // drawPlay, which sees them marked as not yet drawn.
  function hud(): void {
    if (!G || !NAMES) return;
    if (!capI) capI = pic(ART, AO[0], AL[0]);
    if (!wheelI) wheelI = pic(ART, AO[1], AL[1]);
    G.clear();
    G.setColor(2).fillRect(8, 33, 391, 34).fillRect(8, 260, 391, 261);
    G.setColor(3);
    if (capI) G.drawImage(capI, 42, 8);
    if (wheelI) G.drawImage(wheelI, 88, 263);
    G.setFontAlign(-1, 0).setFontMonofonto18();
    G.drawString('CAPS ' + caps, 76, 20);
    G.drawString(mut ? 'A STRIKE KILLS YOU' : 'PRESS WHEEL TO SERVE', 128, 278);
    G.setFontAlign(0, 0).drawString('SHIFT ' + shift, 200, 20);
    // Strikes: three slots
    for (let i = 0; i < 3; i++) {
      const x = 318 + i * 16;
      if (i < strikes) {
        G.setColor(3)
          .drawLine(x, 14, x + 10, 24)
          .drawLine(x + 10, 14, x, 24);
      } else G.setColor(2).drawRect(x, 14, x + 10, 24);
    }
    G.setFontAlign(-1, 0).setFontMonofonto16().setColor(2);
    G.drawString('CUSTOMER', 98, 68);
    G.drawString('ORDER', 24, 141);
    G.drawString('PATIENCE', 24, 220);
    G.setColor(3).setFontMonofonto23();
    // Two-word names go on two lines.
    const n = NAMES[who];
    const sp = n.indexOf(' ');
    if (sp < 0) G.drawString(n, 98, 90);
    else {
      G.drawString(n.substr(0, sp), 98, 90);
      G.drawString(n.substr(sp + 1), 98, 112);
    }
    G.drawString(
      blind ? 'LINE WILL FADE' : mut ? 'FILL TO THE TOP' : 'FILL TO LINE',
      24,
      163,
    );
    G.drawString(FOAM[want], 24, 186);
    face = -1;
    pose = -1;
    segs = -1;
    top0 = 0;
  }

  // Patience: ten boxes, drawn again only when the count changes. With fewer
  // than four left the lit ones blink.
  function bar(): void {
    if (!G) return;
    const n = Math.ceil((10 * patience) / patienceMax);
    const k =
      n * 2 +
      (screen === PLAY && n < 4 && Math.floor((getTime() - reactAt) * 4) % 2
        ? 1
        : 0);
    if (k === segs) return;
    segs = k;
    for (let i = 0; i < 10; i++) {
      G.setColor(i < n && !(k & 1) ? 3 : 1).fillRect(
        24 + i * 15,
        234,
        36 + i * 15,
        246,
      );
    }
  }

  // Half the inside width of the glass at screen row y. The short glass is
  // the tall one squeezed to half its height, so its walls lean twice as far.
  function half(y: number): number {
    const d = (GB - y) * (gh < GH ? 2 : 1);
    return 27.5 + 0.143 * d - (d < 4 ? 4 - d : 0);
  }

  // Fill the inside of the glass from row y1 down to row y2, in the colour set.
  function band(y1: number, y2: number): void {
    if (!G || !P || y2 < y1) return;
    const a = Math.round(half(y1));
    const b = Math.round(half(y2));
    P[0] = GX - a;
    P[1] = y1;
    P[2] = GX + a;
    P[3] = y1;
    P[4] = GX + b;
    P[5] = y2;
    P[6] = GX - b;
    P[7] = y2;
    G.fillPoly(P);
    G.fillRect(GX - b, y2, GX + b, y2);
  }

  // The bottle, the glass and what is in it. Called every tick of a pour, so
  // it draws as little as it can: the bottle when its pose changes, the glass
  // picture when something must be wiped off it (the stream, a hidden line),
  // and the drink only when a level moves or a bubble does.
  function pour(): void {
    'ram';
    if (!G || !P) return;
    // Rows of drink a full glass holds.
    const C = gh < GH ? 64 : 129;
    const t = getTime();
    // The bottle tips further the faster the pour: stopped, slow, steady,
    // fast. A pose is read from the card when it changes, so between two
    // pouring poses it waits a moment and a quick spin-up reads fewer.
    const w =
      screen !== PLAY || speed <= 0.3
        ? 0
        : speed > 3.6
          ? 3
          : speed > 1.8
            ? 2
            : 1;
    if (w !== pose && (pose < 1 || !w || t - poseAt > 0.12)) {
      const b = pic(ART, AO[4 + w], AL[4 + w]);
      if (b) G.setColor(3).drawImage(b, 256, 36);
      else G.setColor(0).fillRect(256, 36, 399, 138);
      pose = w;
      poseAt = t;
      top0 = 0;
    }
    // Customer's line: its row, and half the glass's width there.
    const ly = GB - Math.round((line * C) / 100);
    const lw = Math.round(half(ly));
    // A fading line blinks for half a second once you pour, then goes. It
    // comes back on the result screen.
    const hide =
      screen === PLAY && blind && (fade > 20 || (fade > 10 && !!(fade & 2)));
    if (!top0 || hide !== hid) {
      // The empty glass. Drawing it wipes the drink, the stream and the line.
      if (glassI) {
        // The short glass's picture starts at row 183, the tall one's at 112.
        // The bottle's picture ends at row 138, so under a short glass rows
        // 139 to 182 belong to neither and kept every stream drawn there.
        if (C < 100) G.setColor(0).fillRect(217, 139, 324, 182);
        G.setColor(3).drawImage(glassI, 217, C < 100 ? 183 : 112);
      } else {
        const a = Math.round(half(GB - C)) + 5;
        G.setColor(0).fillRect(217, 112, 324, 258);
        G.setColor(3)
          .drawLine(GX - a, GB - C - 6, GX - 29, GB + 3)
          .drawLine(GX + a, GB - C - 6, GX + 29, GB + 3)
          .drawLine(GX - 29, GB + 3, GX + 29, GB + 3);
      }
      // An arrow each side of the line, or nothing where a hidden line was.
      G.setColor(hide ? 0 : 3);
      P[0] = P[2] = GX - lw - 17;
      P[1] = ly - 5;
      P[3] = ly + 6;
      P[4] = P[6] = GX - lw - 12;
      P[5] = ly + 1;
      P[7] = ly;
      G.fillPoly(P);
      P[0] = P[2] = GX + lw + 17;
      P[4] = P[6] = GX + lw + 12;
      G.fillPoly(P);
      top0 = GB + 1;
      hid = hide;
      ld = -1;
    }
    // Drink and foam in rows: the drink fills rows s0 to GB, the foam rows
    // f0 to s0 - 1. Both are cut off at the brim.
    let d = Math.round((liquid * C) / 100);
    if (d > C) d = C;
    let h = Math.round(((liquid + foam) * C) / 100) - d;
    if (h > C - d) h = C - d;
    if (h < 0) h = 0;
    // Nothing moved: leave the glass as it is. (Bubbles move every third tick.)
    bub++;
    if (d === ld && h === lh && (d < 9 || bub % 3)) return;
    ld = d;
    lh = h;
    const s0 = GB - d + 1;
    const f0 = s0 - h;
    if (f0 > top0) {
      // The foam has sunk: clear the rows it left, and put back the glass's
      // two highlights, which the drink covers and the clearing takes off.
      G.setColor(0);
      band(top0, f0 - 1);
      G.setColor(3);
      P[0] = 227;
      P[2] = 231;
      P[4] = P[6] = 232;
      P[1] = P[3] = C < 100 ? 191 : 128;
      P[5] = P[7] = C < 100 ? 208 : 161;
      G.fillPoly(P);
      P[0] = 313;
      P[2] = 309;
      P[4] = P[6] = 308;
      G.fillPoly(P);
    }
    top0 = f0;
    // The stream runs from the bottle's mouth to just under the surface.
    if (pose > 0) {
      const x = LX[pose] - (SW[pose] >> 1);
      G.setColor(2).fillRect(
        x,
        LY[pose],
        x + SW[pose] - 1,
        Math.min(GB, f0 + Math.min(5, h)),
      );
    }
    if (d > 0) {
      G.setColor(2);
      band(s0, GB);
    }
    if (h > 0) {
      G.setColor(3);
      band(f0, s0 - 1);
      const fw = Math.round(half(f0));
      // A bubbly top: notches along the surface, and dimples below it, each
      // whole and clear of the drink (its top row by row s0 - 3, its bottom
      // row by s0 - 2), from the pictures for this width.
      if (fw !== tw) foamPics(fw);
      if (h > 3 && TN) G.setColor(0).drawImage(TN, GX - fw, f0);
      if (TD && TE && s0 - f0 > 9)
        G.setColor(2)
          .setClipRect(0, 0, 399, s0 - 3)
          .drawImage(TD, GX - fw, f0)
          .setClipRect(0, 0, 399, s0 - 2)
          .drawImage(TE, GX - fw, f0)
          .setClipRect(0, 0, 399, 299);
    }
    // Three bubbles rising through the drink.
    for (let i = 0; i < 3; i++) {
      const y = GB - 4 - ((bub * 2 + i * 40) % 120);
      const x = GX + (i ? 26 * i - 34 : -16);
      if (y > s0 + 4) {
        G.setColor(3)
          .fillRect(x - 1, y - 2, x, y + 1)
          .fillRect(x - 2, y - 1, x + 1, y);
        G.setColor(2).fillRect(x - 1, y - 1, x, y);
      }
    }
    // The line's dashes, dark where they cross the foam: 5 pixels every 9,
    // from a picture made for this line's width.
    if (hide || lw < 4) return;
    if (lw !== dw) {
      dw = lw;
      TL = pic1(2 * lw - 1, 2, (g) => {
        for (let x = 0; x < 2 * lw - 5; x += 9) g.fillRect(x, 0, x + 4, 1);
      });
    }
    if (TL)
      G.setColor(h > 0 && ly >= f0 && ly < s0 ? 0 : 3).drawImage(
        TL,
        GX - lw + 1,
        ly,
      );
  }

  function drawPlay(): void {
    'ram';
    if (!G) return;
    // A pause or result box covers part of the screen: everything is drawn
    // again under it, and again once it has gone.
    const all = full;
    if (all) hud();
    full = paused || screen === RESULT;
    if (all || !paused) drawFace();
    bar();
    pour();
    if (paused) {
      // Two rows; either wheel moves between them, a left press chooses.
      G.setColor(0).fillRect(50, 130, 350, 230);
      G.setColor(3).drawRect(50, 130, 350, 230).drawRect(51, 131, 349, 229);
      G.setFontAlign(0, 0).setFontMonofonto28();
      G.drawString('PAUSED', 200, 150);
      G.setFontMonofonto18();
      for (let i = 0; i < 2; i++) {
        const y = 182 + i * 26;
        if (i === pauseSel) G.setColor(3).fillRect(90, y - 11, 310, y + 11);
        G.setColor(i === pauseSel ? 0 : 2);
        G.drawString(i ? 'EXIT TO APPS' : 'RESUME', 200, y);
      }
    } else if (screen === RESULT) {
      G.setColor(0).fillRect(50, 132, 350, 196);
      G.setColor(3).drawRect(50, 132, 350, 196).drawRect(51, 133, 349, 195);
      G.setFontAlign(0, 0).setFontMonofonto28();
      G.drawString(msg, 200, 154);
      G.setColor(2).setFontMonofonto18();
      G.drawString(msg2, 200, 180);
    }
    G.flip();
  }

  function drawTitle(): void {
    if (!G) return;
    G.clear();
    G.setColor(3).setFontMonofonto36().setFontAlign(0, 0);
    G.drawString('NUKA POUR', 200, 58);
    G.setColor(2).setFontMonofonto18();
    G.drawString('WASTELAND BAR', 200, 92);
    G.setFontMonofonto23();
    for (let i = 0; i < 3; i++) {
      const y = 128 + i * 32;
      if (i === menu) {
        // Wide enough for SOUND: MUSIC + EFFECTS.
        G.setColor(1).fillRect(52, y - 14, 348, y + 14);
        G.setColor(3).drawRect(52, y - 14, 348, y + 14);
      }
      G.setColor(3).drawString(
        i === 0
          ? 'START'
          : i === 1
            ? sound === 1
              ? 'SOUND: MUSIC'
              : sound === 2
                ? 'SOUND: EFFECTS'
                : sound === 3
                  ? 'SOUND: MUSIC + EFFECTS'
                  : 'SOUND: OFF'
            : 'EXIT',
        200,
        y,
      );
    }
    G.setFontMonofonto18().setColor(2);
    G.drawString('BEST: ' + best + ' CAPS', 200, 222);
    G.setFontMonofonto16();
    G.drawString('SPIN LEFT WHEEL TO POUR', 200, 242);
    G.drawString('PRESS IT TO SERVE', 200, 262);
    G.flip();
  }

  function drawOver(): void {
    if (!G) return;
    G.clear();
    G.setColor(3).setFontMonofonto36().setFontAlign(0, 0);
    G.drawString('BAR CLOSED', 200, 80);
    G.setFontMonofonto23().drawString('CAPS EARNED: ' + caps, 200, 136);
    G.drawString('GLASSES SERVED: ' + served, 200, 166);
    G.setColor(2).drawString(newBest ? 'NEW BEST!' : 'BEST: ' + best, 200, 200);
    G.setFontMonofonto16().drawString('PRESS LEFT WHEEL', 200, 246);
    G.flip();
  }

  // ------------------------------------------------- gravestone scene
  // The same scene as Dust & Rads: the view pans down from the stars to a
  // crow on a weathered stone, the crow flies off, and the inscription lights
  // up a line at a time. GRAVE.BIN is a 400 x 467 picture stored as plain
  // screen rows (100 bytes each); it is copied into the screen's own memory 8
  // rows at a time and never held in a variable. BIRD.BIN is 24 small
  // patches: a byte for x / 4, a byte for y, then an image; gvL holds their
  // lengths (0 for a step with no patch).

  function gvShut(): void {
    if (gvF) gvF.close();
    gvF = undefined;
  }

  function gvOpen(name: string): void {
    gvShut();
    gvF = E.openFile(DIR + '/' + name + '.BIN', 'r');
    if (!gvF) throw 'ART';
  }

  function gvRead(n: number): string {
    const b = gvF ? (gvF.read(n) as string) : '';
    if (!b || b.length !== n) throw 'ART';
    return b;
  }

  // Fill screen rows y to 299 with the next rows of the picture.
  function gvPour(y: number): void {
    for (let i = y; i < 300; i += 8)
      poke8(0x10008000 + 100 * i, gvRead(100 * Math.min(8, 300 - i)));
  }

  // Put picture row n at the top of the screen. The first call reads a whole
  // screen; later ones scroll what is there and read only the new rows.
  function gvMove(n: number): void {
    if (!G || n === gvO) return;
    if (gvO < 0) {
      gvOpen('GRAVE');
      if (n && gvF) gvF.skip(100 * n);
      gvPour(0);
    } else {
      G.scroll(0, gvO - n);
      gvPour(300 + gvO - n);
    }
    gvO = n;
    if (n === 167) gvShut();
  }

  // Draw the crow's patches up to number n.
  function gvBird(n: number): void {
    if (!G || !gvL || gvB >= n) return;
    if (!gvB) gvOpen('BIRD');
    // A sprite's four shades run from the background to the drawing colour.
    G.setColor(3);
    while (gvB < n) {
      const len = gvL[gvB++];
      if (len) {
        const b = gvRead(len);
        G.drawImage(b.substr(2), b.charCodeAt(0) * 4, b.charCodeAt(1));
      }
    }
    if (gvB === gvL.length) gvShut();
  }

  // One line of the inscription in shade c.
  function gvText(i: number, c: number): void {
    if (!G) return;
    if (i === 1) G.setFontMonofonto28();
    else if (!i) G.setFontMonofonto23();
    else if (i === 2 || i === 4) G.setFontMonofonto18();
    else G.setFontMonofonto16();
    G.setFontAlign(0, 0)
      .setColor(c)
      .drawString(
        i === 0
          ? 'HERE LIES'
          : i === 1
            ? 'YOU'
            : i === 2
              ? 'SERVED ' + served + (served === 1 ? ' GLASS' : ' GLASSES')
              : i === 3
                ? caps + (newBest ? ' CAPS: NEW BEST!' : ' CAPS EARNED')
                : i === 4
                  ? 'THE SUPER MUTANT WAS NOT HAPPY'
                  : 'PRESS LEFT WHEEL',
        200,
        i < 2 ? 85 + 34 * i : i < 4 ? 104 + 25 * i : i < 5 ? 243 : 278,
      );
  }

  // The closing screens. The gravestone scene draws itself, step by step,
  // from the tick; this draws the plain stone (art missing) and the two
  // spoken lines.
  function drawDead(): void {
    if (!G || (!last && gv < 3)) return;
    G.clear().setFontAlign(0, 0).setColor(3);
    if (last) {
      // Two lines, timed to the spoken clip: the second comes up as the voice
      // reaches it.
      G.setFontMonofonto36().drawString('WAR...', 200, 118);
      if (last > 1) {
        G.drawString('WAR NEVER CHANGES', 200, 162);
        G.setColor(2).setFontMonofonto16();
        G.drawString('PRESS LEFT WHEEL', 200, 268);
      }
    } else {
      G.setColor(1).fillCircle(200, 110, 70).fillRect(130, 110, 270, 220);
      G.setColor(3).drawLine(110, 220, 290, 220);
      for (let i = 0; i < 6; i++) gvText(i, i > 3 ? 2 : 3);
    }
    G.flip();
  }

  // Bring the scene to where it should be ms after it started: 15 steps a
  // second, 76 in all. Steps 3 to 25 pan, 27 on move the crow, and the lines
  // come up dim at steps 41, 48, 55, 60, 67 and 76, bright two steps later
  // (the last two stay dim). Asking for a late time jumps straight there.
  function gvStep(ms: number): void {
    if (gv !== 1) return;
    const n = Math.min(76, Math.floor(ms * 0.015));
    if (n <= gvN) return;
    const t = Math.max(0, Math.min(1, (n - 3) / 22));
    try {
      gvMove(Math.round(167 * t * t * (3 - 2 * t)));
      if (n > 26) gvBird(Math.min(24, n - 26));
    } catch (e) {
      // Art missing or cut short: the plain stone with all its words.
      gvShut();
      gv = 3;
      drawDead();
      return;
    }
    for (let i = 0; i < 6; i++) {
      const k = i < 2 ? 41 + 7 * i : i < 4 ? 45 + 5 * i : i < 5 ? 67 : 76;
      if (n >= k && gvN < k + 2) gvText(i, n < k + 2 || i > 3 ? 2 : 3);
    }
    gvN = n;
    if (n > 75) gv = 2;
  }

  // A super mutant ended the run: keep the score, stop the music and start
  // the gravestone scene.
  function die(): void {
    if (caps > best) {
      best = caps;
      newBest = true;
      saveBest();
    }
    Pip.audioStop();
    sCur = sLoop = -1;
    sEnd = 0;
    sQ = [];
    sting(true);
    glassI = undefined;
    glassK = -1;
    screen = DEAD;
    last = 0;
    gv = 1;
    gvAt = getTime();
    gvN = -1;
    gvO = -1;
    gvB = 0;
    gvL = [
      71, 0, 71, 0, 280, 365, 302, 278, 291, 317, 269, 291, 383, 329, 285, 335,
      293, 317, 327, 299, 185, 149, 40, 0,
    ];
    // A press left over from the pour must not skip the scene.
    lastKnob = gvAt + 0.35;
    gvStep(0);
  }

  function draw(): void {
    if (screen === TITLE) drawTitle();
    else if (screen === OVER) drawOver();
    else if (screen === DEAD) drawDead();
    else drawPlay();
  }

  function endResult(): void {
    resultTimeout = undefined;
    if (dead) {
      die();
      return;
    }
    if (strikes >= 3) {
      if (caps > best) {
        best = caps;
        newBest = true;
        saveBest();
      }
      screen = OVER;
      sting(false);
    } else if (seen % 5 === 0 && msg.substr(0, 5) !== 'SHIFT') {
      // Five customers done: announce the next shift and what it brings.
      const n = seen / 5 + 1;
      msg = 'SHIFT ' + n;
      msg2 =
        n === 2
          ? 'TIGHTER MARGINS'
          : n === 3
            ? 'FIZZY STOCK'
            : n === 4
              ? 'FIZZIER STOCK'
              : n === 5
                ? 'SHORT GLASSES'
                : n === 6
                  ? 'FADING LINES'
                  : 'NO LET-UP';
      // The shift's sign-off follows the payout.
      sAdd(14, 70);
      resultTimeout = setTimeout(endResult, 1500);
    } else nextCustomer();
    draw();
  }

  // s: the sound that comes first, 10 the glass sliding over (then the
  // payout or the rejection 70 ms after it ends), 9 a spill (then the
  // rejection) or 13 the rejection alone (walking out).
  function showResult(a: string, b: string, strike: boolean, s: number): void {
    msg = a;
    msg2 = b;
    if (strike) {
      strikes++;
      // A strike from a super mutant is the end of the run, and of you.
      if (mut) {
        dead = true;
        msg2 = 'THE SUPER MUTANT IS ANGRY';
      }
    }
    // Score and face first, then the sounds: the pour stops, and anything
    // waiting from the last customer is dropped. Before a super mutant's
    // gravestone there is only time for the rejection.
    sStop();
    if (dead) sPlay(13);
    else {
      sPlay(s);
      if (s !== 13) sAdd(strike ? 13 : a === 'PERFECT POUR!' ? 12 : 11, 70);
    }
    // The customer's face says how it went: happy, angry, or unimpressed
    // when the height was right and the foam wrong.
    react = strike ? 5 : b === '+3 CAPS' ? 3 : 4;
    speed = 0;
    screen = RESULT;
    full = true;
    draw();
    if (resultTimeout) clearTimeout(resultTimeout);
    resultTimeout = setTimeout(endResult, 1500);
  }

  function serve(): void {
    const top = liquid + foam;
    if (top < 10) {
      showResult('EMPTY GLASS?', 'STRIKE', true, 10);
      return;
    }
    const off = Math.abs(top - line);
    const foamOk =
      want === 0 ? foam <= 5 : want === 1 ? foam > 5 && foam <= 15 : foam > 15;
    served++;
    // Later shifts pay more, and so does a short glass or a fading line.
    const l = level();
    const extra = (gh < GH ? 5 : 0) + (blind ? 5 : 0);
    if (off <= tolBest && foamOk) {
      caps += 15 + 3 * l + extra;
      showResult(
        'PERFECT POUR!',
        '+' + (15 + 3 * l + extra) + ' CAPS',
        false,
        10,
      );
    } else if (off <= tolOk && foamOk) {
      caps += 8 + 2 * l + extra;
      showResult('NOT BAD', '+' + (8 + 2 * l + extra) + ' CAPS', false, 10);
    } else if (off <= tolOk) {
      caps += 3;
      showResult(
        want === 0 || foam > 15 ? 'TOO FOAMY' : 'NEEDS FOAM',
        '+3 CAPS',
        false,
        10,
      );
    } else {
      showResult(top < line ? 'TOO SHORT' : 'TOO FULL', 'STRIKE', true, 10);
    }
  }

  // One 50ms tick of the pour.
  function step(): void {
    'ram';
    // A short glass holds half as much, so the same pour fills it twice as
    // fast. Fizzy stock turns more of the pour into foam.
    const flow = speed * 0.45 * (gh < GH ? 2 : 1);
    const f = 0.1 + 0.04 * fizz + 0.12 * speed;
    foam += flow * f;
    liquid += flow * (1 - f);
    if (fade) fade++;
    // Foam settles into drink.
    const s = foam * 0.025;
    foam -= s;
    liquid += s * 0.4;
    speed *= 0.85;
    if (speed < 0.05) speed = 0;
    patience--;
    // Running out of patience: two knocks on the bar, once, at the first
    // quiet moment (never over a pour or another sound).
    if (
      !knocked &&
      patience * 10 < patienceMax * 3 &&
      (sCur < 0 || getTime() >= sEnd)
    ) {
      knocked = true;
      sPlay(8);
    }
    if (liquid + foam > 100) {
      liquid = 100 - foam;
      showResult('SPILLED!', 'STRIKE', true, 9);
      return;
    }
    if (patience <= 0) {
      showResult('WALKED OUT', 'STRIKE', true, 13);
      return;
    }
    drawPlay();
  }

  function unhook(): void {
    if (flipInterval) clearInterval(flipInterval);
    flipInterval = undefined;
    if (resultTimeout) clearTimeout(resultTimeout);
    resultTimeout = undefined;
    if (exitTimeout) clearTimeout(exitTimeout);
    exitTimeout = undefined;
    mxs.v = -1;
    if (mxs.f) mxs.f.close();
    mxs.f = undefined;
    mxs.x = mxs.r = undefined;
    MX = undefined;
    Pip.removeListener('knob1', onKnob1);
    Pip.removeListener('knob2', onKnob2);
    Pip.removeListener('torch', onTorch);
    gvShut();
    if (G) Pip.audioStop();
    G = undefined;
    P = undefined;
    TN = TD = TE = TL = undefined;
    tw = dw = -1;
    NAMES = undefined;
    gvL = undefined;
    capI = wheelI = glassI = undefined;
    delete (Pip as NukaPourPipFooter).hideFooter;
    if (!keep) g.clear();
  }

  // Back to INV > APPS.
  // - The screen is not left black while the apps list is rebuilt (about half
  //   a second with 26 apps): a one-line frame goes up first and unhook() is
  //   told to leave the screen alone. The list is drawn over the line.
  // - showMainMenu() alone leaves the mode unset, and the menu's next tick
  //   then opens the first INV page and throws away the list submenuApps()
  //   has just built. Setting the mode and the page first, as the Caravan
  //   port does, makes the menu stay on APPS. If the page table is not as
  //   expected the mode is cleared and the menu opens as it always did.
  function exit(): void {
    exitTimeout = undefined;
    if (G) {
      G.clear();
      G.setFontMonofonto23()
        .setFontAlign(0, 0)
        .setColor(3)
        .drawString('RETURNING TO APPS', 200, 150);
      G.flip();
      keep = true;
    }
    if (Pip.remove) Pip.remove();
    delete Pip.remove;
    if (typeof submenuApps === 'function') {
      showMainMenu();
      try {
        const at = Object.keys(
          (MODEINFO[2] as NukaPourModeInfo).submenu,
        ).indexOf('APPS');
        if (at >= 0) {
          Pip.mode = 2;
          sm0 = at;
          drawHeader(2);
          drawFooter();
          submenuApps();
        }
      } catch (e) {
        (Pip as NukaPourPipMode).mode = null;
      }
    } else E.reboot();
  }

  function toTitle(): void {
    if (resultTimeout) clearTimeout(resultTimeout);
    resultTimeout = undefined;
    sStop();
    screen = TITLE;
    paused = false;
    menu = 0;
    glassI = undefined;
    glassK = -1;
    draw();
  }

  // A press on the closing screens: finish the gravestone scene, then the
  // spoken line, then back to the title.
  function deadPress(t: number): void {
    if (gv === 1) {
      gvStep(9999);
      lastKnob = t + 0.3;
    } else if (last > 1) {
      last = 0;
      gv = 0;
      toTitle();
      music();
    } else if (!last) {
      gvShut();
      gv = 0;
      gvL = undefined;
      // Presses do nothing until both lines are up (see the tick).
      last = 1;
      lastAt = t;
      try {
        Pip.audioStart(WAR);
      } catch (e) {
        // No clip on the card: the words still show.
      }
      drawDead();
    }
  }

  // Left wheel: positive = up, 0 = press.
  function onKnob1(dir: KnobDirection): void {
    'ram';
    if (screen === PLAY) {
      if (paused) {
        // The wheel was probably still turning for the pour when the tuner
        // went down: ignore it for a moment so it can't move the choice.
        if (getTime() - pauseAt < 0.35) return;
        if (dir) {
          click(1, dir);
          pauseSel = 1 - pauseSel;
          drawPlay();
        } else if (pauseSel) {
          if (!exitTimeout) exitTimeout = setTimeout(exit, 10);
        } else {
          // Resuming does not serve the glass.
          paused = false;
          lastKnob = getTime();
          stepAt = lastKnob;
          full = true;
          drawPlay();
        }
        return;
      }
      // Pouring: no debounce, every click counts.
      if (dir > 0) {
        if (!fade) fade = 1;
        speed = Math.min(6, speed + 0.9);
        click(1, 1);
      } else if (dir < 0) speed = 0;
      else {
        const t = getTime();
        if (t - lastKnob < 0.3) return;
        lastKnob = t;
        serve();
      }
      return;
    }
    const t = getTime();
    if (t - lastKnob < 0.03) return;
    lastKnob = t;
    if (screen === TITLE) {
      if (dir) {
        click(1, dir);
        menu = (menu - dir + 3) % 3;
        draw();
      } else if (menu === 2) {
        if (!exitTimeout) exitTimeout = setTimeout(exit, 10);
      } else if (menu === 1) {
        // MUSIC + EFFECTS, MUSIC, EFFECTS, OFF and round again, leaving
        // out what is not on the card.
        sound =
          sound === 3
            ? 1
            : sound === 1
              ? sfxOk
                ? 2
                : 0
              : sound === 2
                ? 0
                : MX
                  ? 3
                  : 1;
        try {
          require('fs').writeFileSync(MUSIC_FILE, '' + sound);
        } catch (e) {
          // No SD card: the choice lasts until the app closes.
        }
        music();
        // A sample of the effects when they are chosen.
        sPlay(0);
        draw();
      } else {
        newRun();
        draw();
      }
    } else if (screen === OVER && !dir) toTitle();
    else if (screen === DEAD && !dir) deadPress(t);
  }

  // Top wheel: title menu; left during a shift goes back to the title.
  function onKnob2(dir: KnobDirection): void {
    if (!dir) return;
    if (screen === TITLE) {
      click(2, dir);
      menu = (menu + dir + 3) % 3;
      draw();
    } else if (screen === PLAY && paused) {
      if (getTime() - pauseAt < 0.35) return;
      click(2, dir);
      pauseSel = 1 - pauseSel;
      drawPlay();
    } else if (screen === PLAY && dir < 0) {
      click(2, dir);
      toTitle();
    }
  }

  function onTorch(): void {
    Pip.brightness = [1, 5, 10, 15, 20].find((v) => v > Pip.brightness) || 1;
    Pip.updateBrightness();
  }

  Pip.remove = unhook;
  loadBest();
  g.clear();
  // Keep the firmware's status bar off the screen while the game runs. The
  // firmware redraws it whenever USB power comes or goes (and for alarms),
  // even over a running app; the game's next frame then covers all but the
  // bar's lowest four rows, which stay at the very bottom of the screen.
  (Pip as NukaPourPipFooter).hideFooter = true;
  draw();
  music();
  Pip.on('knob1', onKnob1);
  Pip.on('knob2', onKnob2);
  Pip.on('torch', onTorch);
  flipInterval = setInterval(() => {
    if (Pip.sleeping || (global.BTN_POWER && BTN_POWER.read())) unhook();
    else if (G) {
      // If anything stopped the loop, start it again (checked every 2 s)
      sTick(getTime());
      if (
        (sound === 1 || sound === 3) &&
        screen !== DEAD &&
        ++musicCheck >= 40
      ) {
        musicCheck = 0;
        if (!Pip.streamPlaying()) music();
      }
      // The radio Play button (pressing the tuner) has no event: read it here
      // and act when it goes down. It pauses a pour (RESUME / EXIT TO APPS)
      // and resumes it.
      const p = typeof BTN_PLAY !== 'undefined' && BTN_PLAY.read();
      if (p && !playWas && screen === PLAY) {
        // Pressing the tuner again always resumes, whichever row is lit.
        paused = !paused;
        pauseSel = 0;
        pauseAt = getTime();
        stepAt = pauseAt;
        full = true;
        drawPlay();
      }
      playWas = p;
      if (screen === PLAY && !paused) {
        // The pour moves ten times a second. That is the rate it has always
        // run at on the Pip-Boy: the old serving screen took a tenth of a
        // second to draw, so each 50 ms tick came about twice as late. The
        // new screen draws faster, and running at its own pace would drain
        // patience and settle foam nearly twice as fast. So the pour keeps
        // its old pace by the clock, and the screen is sent on every tick.
        const t = getTime();
        if (t - stepAt >= every - 0.01) {
          stepAt = t - stepAt > 3 * every ? t : stepAt + every;
          step();
        } else {
          drawFace();
          G.flip();
        }
      } else {
        if (screen === DEAD && gv === 1) gvStep((getTime() - gvAt) * 1000);
        else if (screen === DEAD && last === 1 && getTime() - lastAt > 1.45) {
          // The voice reaches "war never changes" 0.93 s in. From here a
          // press goes back to the title, after a short hold.
          last = 2;
          lastKnob = getTime() + 0.3;
          drawDead();
        }
        if (G) G.flip();
      }
    }
  }, 50);
})();

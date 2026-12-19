# Patch notes

Newest first. To update, copy the files in [`sdcard/`](sdcard) (and, if you
use them, [`optional-sounds/`](optional-sounds)) over the old ones on the
Pip-Boy's SD card. Your saved best and `SOUND` choice are kept.

## 1.7.3

- Fixed: with `SOUND: MUSIC + EFFECTS`, starting a new game after a run
  played the music but none of the effects, until the game was closed.
- The cause: the sound mixer needs one unbroken 4,620-byte piece of memory
  for each piece of sound it reads. When the music restarted at the title,
  the game asked for a second such piece while still holding the first, and
  after a run (the gravestone scene's pictures) memory was too broken up for
  that. Once that happened every later read came back in pieces, and the
  firmware can't mix those.
- Now the game keeps the piece it already has. If a read still comes back in
  pieces, it tidies the memory (about 6 ms, a quick clean-up, not a defrag)
  and reads it again. It also keeps its piece when a bit of sound arrives too
  late to play, and it sets up everything a read needs before letting the
  piece go, so nothing else takes part of it.
- Only `USER/NUKA_POUR/GAME.min.js` and `APPINFO/nukapour.info` changed.

## 1.7.2

- Loads in less memory. While it loads the game, the launcher
  (`USER/nukapour.js`) has Espruino store the game's code pretokenised
  (keywords as single bytes, no spaces), then puts that setting back as it
  was. 30 to 60 more memory blocks are free while you play; the game itself
  is unchanged.
- Only `USER/nukapour.js` and `APPINFO/nukapour.info` changed.

## 1.7.1

- A new spoken last line (`WAR.wav`) for the super mutant's gravestone scene:
  "War. War never changes.", made by BoS-Grim with ElevenLabs. It is about 3
  seconds long and as loud as the old one.
- The second line of text, `WAR NEVER CHANGES`, now comes up 1.45 seconds
  after the voice starts (0.95 before), as the voice reaches it. A press
  still does nothing until it is up.
- Only `USER/NUKA_POUR/GAME.min.js`, `USER/NUKA_POUR/WAR.wav` and
  `APPINFO/nukapour.info` changed.

## 1.7.0

- `SOUND: MUSIC + EFFECTS`. The effects now play over the music instead of
  taking turns with it. The title's `SOUND` option goes MUSIC + EFFECTS,
  MUSIC, EFFECTS, OFF; your old choice carries over, and a first run starts
  on MUSIC + EFFECTS when the effect files are on the card. It needs one more
  optional file, `MIXES.BIN` (398 KB): the same effects cut into short pieces,
  turned down at their loudest moments so that music and effect together
  never clip. The game mixes each piece into the music just before it is due,
  so an effect never stops or delays the music. An effect that is cut short
  (stopping a pour) fades out over about a quarter of a second. The wheel
  clicks are left out with MUSIC + EFFECTS (they would clip over the music).
- Faster pour screen: the foam's notches and dimples and the customer's
  dashed line are drawn from small pictures made once, instead of dozens of
  small rectangles every frame. The screen looks exactly the same. A pour
  step draws in 28 ms instead of 50, and the game runs at about 19 frames a
  second with MUSIC (14 before) and 16 with MUSIC + EFFECTS.

## 1.6.1

- A closing sting when a run ends: after the third strike's buzz as the GAME
  OVER screen comes up, and as a super mutant's gravestone scene starts (the
  spoken last line still follows). It plays with SOUND: MUSIC too (the music
  pauses for it) and is silent with OFF. Made by BoS-Grim with ElevenLabs
  (elevenlabs.io); one more optional file, OVER.wav (27 KB).

## 1.6.0

- Sound effects (optional files, 192 KB): the glass set down and the bottle
  opened for each order, four pour loops (slow, steady, fast, and one for a
  fast pour building a thick head), a short tail or a long settling fizz when
  the pour stops, two knocks on the bar when a customer runs out of patience,
  the glass sliding over on a serve followed by caps for a sale, the cash
  register for a perfect pour or a buzz for a rejection, a splash for a spill,
  and a sign-off between shifts. Bottle caps and cash register recorded by
  BoS-Grim; the other effects made with ElevenLabs (elevenlabs.io) and
  arranged by Astra.
- The title's MUSIC: ON/OFF option is now SOUND: MUSIC, EFFECTS or OFF (the
  Pip-Boy plays one sound at a time). Your old choice carries over. Without
  the effect files EFFECTS is skipped. OFF is now silent: the wheel clicks and
  result beeps of the old MUSIC: OFF are gone.
- A payout is never cut short by the next pour: the new pour's sound starts
  when the caps or the register have finished. The pour itself is not held up.

## 1.5.2

- Short glass: the piece of the pour stream between the bottle and the glass
  stayed on screen after you stopped pouring (a line sticking up out of the
  glass). It is cleared with the glass now.
- The Pip-Boy's status bar no longer shows through at the very bottom of the
  screen. The firmware redraws it whenever USB power comes or goes, even over
  a running game, and its lowest four rows stayed on screen (a bar with two
  gaps). The game now keeps it hidden while it runs.
- New Super Mutant portrait (all eight tiles: idle, blinks, talking, happy,
  impatient, angry). Only FACES.BIN changes; the other nine customers are the
  same.

## 1.5.1

- EXIT (from the title and from the tuner pause) no longer leaves the screen
  black for half a second: "RETURNING TO APPS" stays up until the apps list is
  drawn.
- EXIT now lands on INV > APPS. Before, the firmware opened the first INV page
  a moment after the list was drawn.
- About 680 more blocks of memory while playing (measured with 26 apps
  installed): opened from the apps list, the game used to keep the whole list
  in memory for as long as it ran. The launcher now starts the game from a
  timer once the list has closed.

## 1.5.0

- A new serving screen. Caps (with a cap icon), the shift and the strikes run
  along the top; the customer's portrait sits beside the name; the order and a
  patience bar of ten boxes are on the left; PRESS WHEEL TO SERVE runs along
  the bottom. The patience boxes blink when fewer than four are left.
- Every customer has a portrait with eight pictures. They speak the order as
  they arrive, blink while they wait, look impatient when patience runs low,
  and look happy, angry or unimpressed at the result (FACES.BIN).
- A big bottle reaches in from the top right and tips through four poses as
  the pour speeds up, with a thicker stream the faster it pours. The glass is
  larger, the drink and the foam are two clear layers with a bubbly top, and a
  short glass has its own picture (ART.BIN).
- The pour itself, scoring, patience, shifts and super mutants are unchanged.
- The pour now keeps its pace by the clock: ten moves a second, the pace it
  always ran at on the Pip-Boy, where the old screen took a tenth of a second
  to draw. The new screen draws faster and is sent about twice as often, so
  the scan line is smoother, and the game plays at the speed it did.
- Without the two picture files the game still plays, with a plain glass.

## 1.4.0

- Super mutants. Each shift has a 15 in 100 chance of one coming in, as its
  second to fifth customer, never more than one a shift. He always wants the
  glass filled to the top, and the panel warns A STRIKE KILLS YOU: any strike
  from him (too short, a spill, a walk-out, an empty glass) ends the run at
  once, whatever your strike count.
- A run a super mutant ends closes on the gravestone scene from Dust & Rads
  (GRAVE.BIN, BIRD.BIN) with your glasses and caps on the stone, then the
  spoken closing line, "WAR... WAR NEVER CHANGES" (WAR.wav). The music stops
  for both and starts again at the title. Without the files a plain stone and
  the words still show.
- Nobody else is called SUPER MUTANT any more (it used to be one of the ten
  names any customer could have).
- The game is now loaded a few functions at a time by a small launcher
  (USER/nukapour.js loads USER/NUKA_POUR/GAME.min.js), so it needs far less
  memory while it starts.

## 1.3.0

- The pause (press the tuner) now has two choices, RESUME and EXIT TO APPS.
  Either wheel moves between them and a press of the left wheel chooses.
  Pressing the tuner again still resumes.

## 1.2.1

- The first customer of shift 5 always brings a short glass, and the first of
  shift 6 always a fading line (on a full-size glass). Before, each was left
  to chance, so a shift could announce SHORT GLASSES and then serve none.
- From 400 caps in a run, fading lines come for six customers in ten instead
  of one in three (still only from shift 6).

## 1.2.0

- Pause: press the tuner (the radio Play button) during a pour; press it or
  the left wheel again to carry on.
- Shifts: every five customers a new shift starts and the game gets harder.
  Margins tighten, fill lines move further down and up the glass, and from
  shift 3 the stock is fizzier. Later shifts pay more caps.
- Late twists: short glasses from shift 5 and fading lines from shift 6, one
  customer in three each, worth 5 extra caps.
- A customer always waits at least long enough for the order to be poured.

## 1.1.1

- The drink is centred in the glass. It sat a pixel nearer the left wall than
  the right.

## 1.1.0

- Background music that loops while you play (MUSIC.wav). Turn it on or off
  from the title menu; the choice is saved.

## 1.0.0

- First release.

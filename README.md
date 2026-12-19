# Nuka Pour

A bartending game for the Pip-Boy 3000 Mk V (The Wand Company). Tend bar in
the wasteland: spin the left wheel to tip the bottle and fill each glass to
the customer's line, with just the foam they asked for, before they lose
patience. Mind the super mutants.

> **Mk V only.** It runs from INV > APPS on the Pip-Boy 3000 Mk V.

![Nuka Pour on the Pip-Boy: a fast pour, a perfect pour, and a super mutant's order](screenshot.png)

## How to play

Spin the left wheel to tip the bottle: spin faster to pour faster, but a fast
pour foams up. Each customer wants their glass filled to a line, with no foam,
a little foam or extra foam. Stop early: the pour keeps going for a moment
after you stop, and foam settles down over time. Press the wheel to serve.

Perfect pours earn 15 caps, close ones 8. A spill, a walk-out or a bad pour is
a strike; three strikes and the bar closes. Customers get less patient as the
night goes on. Your best total is saved.

Every five customers a new shift starts, and each one adds something:

| Shift | What changes                                                       |
| ----- | ------------------------------------------------------------------ |
| 2     | Tighter margins, and fill lines start to move away from the middle |
| 3     | Fizzy stock: more of every pour turns to foam                      |
| 4     | Fizzier stock                                                      |
| 5     | Some customers bring a short glass, which fills twice as fast      |
| 6     | For some customers the line fades half a second after you start    |

The first customer of shift 5 always brings a short glass and the first of
shift 6 always a fading line; after that each turns up for about one customer
in three. Once a run has earned 400 caps, the fading line turns up for about
six in ten. Later shifts pay more caps for the same pour, and a short glass or
a fading line pays 5 more.

**Super mutants.** Every shift has a 15 in 100 chance of one super mutant
coming in (as the second to fifth customer, never more than one a shift). He
always wants the glass filled to the top, and the panel warns
`A STRIKE KILLS YOU`: any strike from him ends the run at once, however many
strikes you had. The run then closes on a gravestone with your glasses and
caps on it, and a spoken last line.

## Sound

The title menu's `SOUND` option picks `MUSIC + EFFECTS`, `MUSIC`, `EFFECTS` or
`OFF`.

With effects you hear the glass set down and the bottle opened for each order,
the pour (slow, steady, fast, or foaming up) and how it settles when you stop,
a knock on the bar when a customer runs out of patience, the glass sliding
over when you serve, then caps for a sale, the cash register for a perfect
pour or a buzz for a rejection, a spill, and a sign-off at the end of each
shift. When a run ends a closing sting plays with every choice but `OFF`.

With `MUSIC + EFFECTS` the effects play over the music. The Pip-Boy streams
one sound at a time, so the game mixes each effect into the music itself, a
quarter of a second ahead, from `MIXES.BIN`: the same effects cut into short
pieces and turned down at their loudest moments so that music and effect
together never clip. With `EFFECTS` they play on their own at full level.

The sound effects are optional: see [Install](#install). Without them the
`SOUND` option only offers `MUSIC` and `OFF`; without `MIXES.BIN` it skips
`MUSIC + EFFECTS`. Either way the game is otherwise the same.

## Controls

| Input                        | Action                               |
| ---------------------------- | ------------------------------------ |
| Top-left knob (spin up)      | Pour (faster spinning = faster pour) |
| Top-left knob (down)         | Stop pouring at once                 |
| Top-left knob (press)        | Serve the glass (title: select)      |
| Top-right knob (rotate left) | Leave the shift, back to the title   |
| Top-right knob (rotate)      | Title: choose menu item              |
| Tuner (press)                | Pause or resume a pour               |
| While paused: either wheel   | Move between RESUME and EXIT TO APPS |
| While paused: left press     | Choose                               |
| Top-right torch button       | Cycle screen brightness              |
| Title menu `SOUND`           | Music and/or sound effects, or none  |
| Title menu `EXIT`            | Return to INV > APPS                 |
| Power button                 | Sleep (the game closes itself)       |

## Install

Copy everything in [`sdcard/`](sdcard) to the same places on the Pip-Boy's SD
card, keeping the folders:

| File in this repository             | Goes to on the SD card       |
| ----------------------------------- | ---------------------------- |
| `sdcard/USER/nukapour.js`           | `USER/nukapour.js`           |
| `sdcard/USER/NUKA_POUR/GAME.min.js` | `USER/NUKA_POUR/GAME.min.js` |
| `sdcard/USER/NUKA_POUR/ART.BIN`     | `USER/NUKA_POUR/ART.BIN`     |
| `sdcard/USER/NUKA_POUR/FACES.BIN`   | `USER/NUKA_POUR/FACES.BIN`   |
| `sdcard/USER/NUKA_POUR/GRAVE.BIN`   | `USER/NUKA_POUR/GRAVE.BIN`   |
| `sdcard/USER/NUKA_POUR/BIRD.BIN`    | `USER/NUKA_POUR/BIRD.BIN`    |
| `sdcard/USER/NUKA_POUR/MUSIC.wav`   | `USER/NUKA_POUR/MUSIC.wav`   |
| `sdcard/USER/NUKA_POUR/WAR.wav`     | `USER/NUKA_POUR/WAR.wav`     |
| `sdcard/APPINFO/nukapour.info`      | `APPINFO/nukapour.info`      |

**Sound effects (optional, 617 KB).** To add them, also copy the 17 files
in [`optional-sounds/USER/NUKA_POUR/`](optional-sounds/USER/NUKA_POUR) into
`USER/NUKA_POUR/` on the card: the 16 effects (219 KB) and `MIXES.BIN`
(398 KB, for `SOUND: MUSIC + EFFECTS`). The 16 effects alone give
`SOUND: EFFECTS`. A first run with the files on the card starts on
`MUSIC + EFFECTS`; an earlier choice is kept.

You can copy the files with the card in a card reader, or over USB with the
file manager on [pip-boy.com](https://www.pip-boy.com/3000-mk-v/file-manager).
The game then appears as **Nuka Pour** under INV > APPS.

The game makes two files of its own: `USER/NUKA_POUR/BEST.TXT` (your best
total) and `USER/NUKA_POUR/MUSIC.TXT` (the `SOUND` choice: 0 off, 1 music, 2
effects, 3 music and effects). Delete `BEST.TXT` to reset the best. Copying a new version over an
old one keeps both. Nothing else on the Pip-Boy is changed, and nothing is
written to its internal flash.

`USER/nukapour.js` is a small launcher that loads the game a few functions at
a time, so it needs far less memory while it starts.

## Memory and other apps

Everything loaded on the Pip-Boy shares one pool of memory: about 4,000 to
4,500 blocks are free at INV > APPS (fewer with many apps installed). Nuka
Pour needs about 2,000 of them while it runs with `MUSIC + EFFECTS`.

Some apps keep running in the background after you exit them, and keep their
memory until the Pip-Boy is switched fully off: for example the light effects
of HAMCo LED (about 1,300 blocks) and the hum of CRT Theme Editor (about 800).
With both of those loaded, about 1,600 blocks were left at the apps list, less
than Nuka Pour needs, and in that test the Pip-Boy's own menu stopped working:
the top and bottom bars went missing and turning the dial did nothing.

If Nuka Pour will not start, stops with an error, or the menus act up, switch
the Pip-Boy fully off (the power-off animation plays) and on again. Sleep
keeps everything in memory, so it does not help. Then open only the
background apps you want.

## Tested

On a Pip-Boy 3000 Mk V with firmware 2.04 (Espruino 2v29.402):

- The files on the device were checked against the ones in this repository.
- Opened from INV > APPS with 26 apps installed: 1.6.1 had about 3,350
  memory blocks free at the title and about 2,900 while pouring; 1.7.0 with
  `MUSIC + EFFECTS` on has about 2,370 free while it runs (the 4.6 KB read
  buffer the mixer keeps for its pieces is most of the difference), with no
  errors.
- 1.6.0 and 1.6.1: orders played with `SOUND: EFFECTS`: the glass and bottle,
  every pour loop, the tail and the settling fizz, a spill, the knock for a
  customer running out of patience, serving with caps, the register and the
  buzz, the shift sign-off, and `EXIT`. The closing sting with `MUSIC` and
  with `EFFECTS`. A run ended by a super mutant: the sting, the gravestone,
  then the spoken line. No errors, memory back after `EXIT`, and the saved
  best and `SOUND` choice untouched.
- 1.7.0: a steady pour timed with each `SOUND` choice: about 19 frames a
  second with `MUSIC` (14 in 1.6.1) and 16 with `MUSIC + EFFECTS`, the pour
  moving at full speed in both. With `MUSIC + EFFECTS` every piece of the pour
  loops reached the music in time and the music never ran out between them. A
  screenshot of the new pour drawing.
- 1.7.1: the new `GAME.min.js` and `WAR.wav` were checked on the device
  against this repository. The gravestone ending with the new line and its
  timing was tested in the simulator, not played through on the device.
- 1.7.2: the new launcher, opened from the console like the apps list opens
  it, the Pip-Boy freshly switched on: the title came up with no errors, with
  30 to 60 more blocks free than 1.7.1 (2,936 and 2,964 in two openings,
  against 2,903); the setting it changes was back to normal afterwards, and
  the saved best and `SOUND` choice were untouched.
- 1.7.3: the cause and the fix were checked on the Pip-Boy with test copies
  of 1.7.2 and 1.7.3. With every other unbroken piece of memory held, the
  caps payout (8 pieces of sound) reached the speaker 0 times out of 8 in
  1.7.2 and 8 out of 8 in 1.7.3. After a run ended by the gravestone scene
  and a new game started, with about 1,400 blocks held as a stand-in for
  other apps, 1.7.2 played 7 of the 8 pieces and 1.7.3 all 8. No errors, and
  memory was back after `EXIT`.
- The wheel turns in these tests were sent to the Pip-Boy over USB, not made
  by hand.

In a simulator: about 287,000 checks over whole shifts and runs (every shift's
changes, short glasses, fading lines, super mutants, strikes, pause, saving
the best, exit, and closing by sleep, the power button or the mode dial), 57
checks of the sound sequence, and 129 checks of the `MUSIC + EFFECTS` mixer:
every piece lands within 16 samples of where it belongs, late pieces are
skipped rather than played late, the music is never pushed back, and every
effect plays, loops and fades as it should through whole shifts, a read that
comes back in pieces is read again after a tidy, and the mixer keeps its
memory when the music restarts (1.7.3). The new pour
drawing was compared with the old one frame by frame over 480 frames: the
same pixels.

Not tested: firmware other than 2.04.

## Patch notes

Current version: **1.7.3**: fixes the effects going quiet with
`MUSIC + EFFECTS` when you start a new game after a run (only the music
played). 1.7.2 loads in less memory (30 to 60 more blocks free while you
play). Every version's changes are in
[PATCH_NOTES.md](PATCH_NOTES.md).

## Source

[`source/`](source) holds the TypeScript source in the layout of the community
repository,
[CodyTolene/pip-boy-3000-mk-v-apps](https://github.com/CodyTolene/pip-boy-3000-mk-v-apps).
`sdcard/USER/nukapour.js` and `sdcard/USER/NUKA_POUR/GAME.min.js` are the
files that repository's build makes from it; the sound effects are in
`source/optional` (listed as optional files). [`tools/`](tools) has the
script that builds `MIXES.BIN` from the effects.

## Credits

- Background music (`MUSIC.wav`): from [Pixabay](https://pixabay.com), used
  under the Pixabay Content License.
- The spoken last line (`WAR.wav`): made by BoS-Grim with
  [ElevenLabs](https://elevenlabs.io) (new in 1.7.1).
- Sound effects: the bottle caps and the cash register were recorded by
  BoS-Grim, who also made the closing sting with ElevenLabs; the other effects
  were made with ElevenLabs (elevenlabs.io) and arranged by Astra.
- The customers' portraits, the bottle, the glasses and the gravestone scene
  were drawn from design packs made with Astra.

## License

CC BY-NC 4.0: free to share and adapt with credit, not for commercial use. See
[LICENSE.md](LICENSE.md).

Written with Claude's help. Not affiliated with Bethesda or The Wand Company.

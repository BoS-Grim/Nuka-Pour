# Nuka Pour

### Description

Tend bar in the wasteland. Spin the left wheel to tip the bottle: spin faster to
pour faster, but a fast pour foams up. Each customer wants their glass filled to
a line, with no foam, a little foam or extra foam. Stop early: the pour keeps
going for a moment after you stop, and foam settles down over time. Perfect
pours earn 15 caps, close ones 8. A spill, a walk-out or a bad pour is a strike;
three strikes and the bar closes. Customers get less patient as the night goes
on. Your best total is saved.

Every five customers a new shift starts, and each one adds something:

| Shift | What changes                                                       |
| ----- | ------------------------------------------------------------------ |
| 2     | Tighter margins, and fill lines start to move away from the middle |
| 3     | Fizzy stock: more of every pour turns to foam                      |
| 4     | Fizzier stock                                                      |
| 5     | Some customers bring a short glass, which fills twice as fast      |
| 6     | For some customers the line fades half a second after you start    |

The first customer of shift 5 always brings a short glass and the first of shift
6 always a fading line; after that each turns up for about one customer in
three. Once a run has earned 400 caps, the fading line turns up for about six in
ten.

Later shifts pay more caps for the same pour, and a short glass or a fading line
pays 5 more.

**Super mutants.** Every shift has a 15 in 100 chance of one super mutant coming
in (as the second to fifth customer, never more than one a shift). He always
wants the glass filled to the top, and the panel warns `A STRIKE KILLS YOU`: any
strike from him ends the run at once, however many strikes you had. Wrong foam
at the right height is still not a strike. The run then closes on a gravestone
with your glasses and caps on it, and a spoken last line.

### Sound

The title menu's `SOUND` option picks `MUSIC + EFFECTS`, `MUSIC`, `EFFECTS` or
`OFF`. With effects you hear the glass set down and the bottle opened for each
order, the pour (slow, steady, fast, or foaming up) and how it settles when you
stop, a knock on the bar when a customer runs out of patience, the glass sliding
over when you serve, then caps for a sale, the cash register for a perfect pour
or a buzz for a rejection, a spill, and a sign-off at the end of each shift.
When a run ends (three strikes, or a super mutant) a closing sting plays with
every choice but `OFF`.

With `MUSIC + EFFECTS` the effects play over the music. The Pip-Boy streams one
sound at a time, so the game mixes the effects into the music itself, a quarter
of a second at a time, from `MIXES.BIN`: the same effects cut into pieces and
turned down at their loudest moments so the two together never clip. With
`EFFECTS` they play on their own, at full level, and the wheel clicks too.

The sound effects (16 files, 219 KB, plus `MIXES.BIN`, 398 KB) are optional.
Without them on the card `SOUND` only offers `MUSIC` and `OFF`, and without
`MIXES.BIN` it skips `MUSIC + EFFECTS`. The bottle caps and the cash register
were recorded by BoS-Grim, who also made the closing sting with ElevenLabs; the
other effects were made with ElevenLabs (elevenlabs.io) and arranged by Astra.

### Controls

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
| Power button                 | Sleep (the app closes itself)        |

### Files

- `USER/nukapour.js` (a small launcher)
- `USER/NUKA_POUR/GAME.min.js` (the game, loaded by the launcher)
- `USER/NUKA_POUR/ART.BIN` (the bottle, the glasses and the icons)
- `USER/NUKA_POUR/FACES.BIN` (the customers' portraits)
- `USER/NUKA_POUR/MUSIC.wav` (background music, streamed from the SD card)
- `USER/NUKA_POUR/GRAVE.BIN`, `USER/NUKA_POUR/BIRD.BIN` (the gravestone scene)
- `USER/NUKA_POUR/WAR.wav` (the spoken last line)
- `USER/NUKA_POUR/BEST.TXT` (created by the game: your best score)
- `USER/NUKA_POUR/MUSIC.TXT` (created by the game: the `SOUND` choice)

Optional sound effects, streamed from the SD card:

- `USER/NUKA_POUR/GLASS.wav`, `OPEN.wav` (a new order)
- `USER/NUKA_POUR/SLOW.wav`, `STEADY.wav`, `FAST.wav`, `FROTH.wav` (pour loops)
- `USER/NUKA_POUR/TAIL.wav`, `SETTLE.wav` (the end of a pour)
- `USER/NUKA_POUR/KNOCK.wav`, `SPILL.wav`, `SERVE.wav` (at the bar)
- `USER/NUKA_POUR/CAPS.wav`, `PERFECT.wav`, `REJECT.wav`, `SHIFT.wav` (results)
- `USER/NUKA_POUR/OVER.wav` (the closing sting)
- `USER/NUKA_POUR/MIXES.BIN` (all the effects in pieces, for `MUSIC + EFFECTS`)

### License

CC-BY-NC-4.0

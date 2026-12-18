# Tools

`mkmixes4.py` builds `MIXES.BIN`, the file behind `SOUND: MUSIC + EFFECTS`:

```
python3 mkmixes4.py <folder of effect WAVs> MIXES.BIN
```

The folder holds the 15 effects (every optional sound but `OVER.wav`) as
16 kHz mono 16-bit PCM WAVs with the game's names (`GLASS.wav`, `OPEN.wav` and
so on). The optional files are IMA ADPCM, so convert them first, for example
`ffmpeg -i GLASS.wav -c:a pcm_s16le pcm/GLASS.wav`. The shipped `MIXES.BIN`
was built from the effects before they were compressed, so a rebuild from the
optional files sounds the same but is not byte for byte identical.

It needs Python 3 and NumPy. `mkmixes.py` holds the shared helpers; the
format is described at the top of `mkmixes4.py`.

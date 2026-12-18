// =============================================================================
//  Name: Nuka Pour (launcher)
//  License: CC-BY-NC-4.0
//  Repository: https://github.com/CodyTolene/pip-boy-3000-mk-v-apps
// =============================================================================
//  Evaluating a whole game file at once needs the source text and the
//  functions built from it in memory together (about twice the file size).
//  Opened from INV > APPS, with the apps list still in memory, that leaves
//  little room once a game passes about 8KB.
//
//  So this launcher reads only the body of the minified game
//  (`!function(){BODY}();`) in 2KB pieces and evaluates it here a few
//  complete top-level functions at a time, splitting where one function ends
//  and the next begins (`}function `). Only one small piece of source text is
//  held at once. Everything is evaluated in this function's scope, so the
//  game's functions and variables stay private and can see each other.
//
//  The game's minified names land in this same scope, so the loader keeps its
//  own state on one global (`NPL`) that the game can't overwrite, and removes
//  it when done. GAME.ts must not declare functions inside other functions
//  (check: every `}function ` in GAME.min.js is a top-level boundary).
//
//  Started from the apps list, the firmware evaluates this file inside its own
//  menu code, and every function made there keeps that menu (the list of all
//  installed apps) in memory for as long as the game runs: about 680 blocks
//  with 26 apps, a tenth of the Pip-Boy's memory. So the first pass loads
//  nothing: it asks for this file again from a string timer, which runs in
//  the global scope, and the menu is freed before the game is read.
//  `global.NPG` marks the second pass.
//
//  The loader must stay a function whose statements are at its top level, not
//  inside an if or any other block: on Espruino a `let` or `const` made by
//  eval inside a block belongs to that block and is gone when the block ends,
//  while the game's functions live on.

if (global.NPG) {
  (function (): void {
    // Close whatever is still loaded (a menu, or an earlier copy of this game
    // after sleep), then collect garbage, so loading has the most room.
    if (Pip.removeSubmenu) Pip.removeSubmenu();
    delete Pip.removeSubmenu;
    if (Pip.remove) Pip.remove();
    delete Pip.remove;
    delete global.NPG;
    process.memory();
    global.NPL = {
      p: 'USER/NUKA_POUR/GAME.min.js',
      f: undefined,
      s: undefined,
      n: 0,
      b: '',
      c: undefined,
      i: 0,
    };
    try {
      global.NPL.s = require('fs').statSync(global.NPL.p);
      global.NPL.f = E.openFile(global.NPL.p, 'r');
    } catch (e) {
      // No SD card, or no game file: handled below.
    }
    if (!global.NPL.f || !global.NPL.s) {
      // The game file is not on the card: say so, then go back to the apps
      // list (nothing else is running to take a press).
      delete global.NPL;
      g.clear()
        .setFontMonofonto18()
        .setFontAlign(0, 0)
        .setColor(3)
        .drawString('NUKA POUR: GAME FILE MISSING', 240, 150)
        .drawString('USER/NUKA_POUR/GAME.MIN.JS', 240, 176);
      setTimeout('showMainMenu();submenuApps()', 3000);
      return;
    }
    // Pretokenise while loading: every function made from the game's text is
    // stored with keywords as single bytes and without spaces (measured on
    // the device: 61 more blocks free at the title). The flag is global, so a
    // timer queued now puts it back as it was right after this load, even if
    // the load stops with an error.
    setTimeout(
      'E.setFlags({pretokenise:' + (E.getFlags().pretokenise ? 1 : 0) + '})',
      0,
    );
    E.setFlags({ pretokenise: 1 });
    global.NPL.n = global.NPL.s.size - 16;
    global.NPL.s = undefined;
    global.NPL.f.skip(12);
    while (global.NPL.n > 0) {
      global.NPL.c = global.NPL.f.read(
        global.NPL.n < 2048 ? global.NPL.n : 2048,
      );
      if (!global.NPL.c || typeof global.NPL.c !== 'string') break;
      global.NPL.n -= global.NPL.c.length;
      // Look for the split in the piece just read, never in the text carried
      // over: a string fresh from the card is searched in 1-3 ms, one built by
      // joining pieces far more slowly.
      global.NPL.i = global.NPL.c.lastIndexOf('}function ');
      if (global.NPL.i >= 0 && global.NPL.n > 0) {
        eval(global.NPL.b + global.NPL.c.slice(0, global.NPL.i + 1));
        global.NPL.b = global.NPL.c.slice(global.NPL.i + 1);
      } else global.NPL.b += global.NPL.c;
      global.NPL.c = undefined;
    }
    global.NPL.f.close();
    global.NPL.c = global.NPL.b;
    global.NPL.b = '';
    eval(global.NPL.c);
    delete global.NPL;
  })();
} else {
  global.NPG = 1;
  setTimeout("eval(require('fs').readFile('USER/nukapour.js'))", 10);
}

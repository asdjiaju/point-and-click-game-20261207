// The screenshot scenes behind ?shot=start|key|matches|end. Each one sets the
// game to a real state it can reach by playing — the same states a player
// reaches by clicking — and returns the clock to freeze the frame at, so the
// same seed always gives the same frame. The four shots together show the
// painted scene, the character, the three usable hotspots, a dialogue line
// and the inventory strip with both objects in it.

import { LINES } from './game.js';

// The staged state for each shot: which objects are carried, what is open or
// lit, which line is showing, which hotspot the focus ring sits on, and the
// frozen clock (the lighthouse beam and the flame flicker are functions of it).
const SHOTS = {
  start: {
    time: 1.2,
    hasKey: false,
    drawerOpen: false,
    hasMatches: false,
    lampLit: false,
    line: LINES.intro,
    focusId: 'key',
  },
  key: {
    time: 2.0,
    hasKey: true,
    drawerOpen: false,
    hasMatches: false,
    lampLit: false,
    line: LINES.keyTaken,
    focusId: 'drawer',
  },
  matches: {
    time: 2.6,
    hasKey: true,
    drawerOpen: true,
    hasMatches: true,
    lampLit: false,
    line: LINES.drawerOpened,
    focusId: 'lamp',
  },
  end: {
    time: 3.4,
    hasKey: true,
    drawerOpen: true,
    hasMatches: true,
    lampLit: true,
    line: LINES.lampWon,
    focusId: 'lamp',
  },
};

/**
 * Set `game` to the named scene (start, key, matches or end; any other name
 * is start) and return the clock to freeze at. The title card is hidden and
 * the game counts as started, so the frame is the game itself, not its cover.
 */
export function stageShot(name, game) {
  const shot = SHOTS[name] ?? SHOTS.start;
  const s = game.state;
  s.started = true;
  s.hasKey = shot.hasKey;
  s.drawerOpen = shot.drawerOpen;
  s.hasMatches = shot.hasMatches;
  s.lampLit = shot.lampLit;
  s.won = shot.lampLit;
  s.selectedId = null;
  s.hoverId = null;
  s.focusId = shot.focusId;
  s.dialogue = [{ speaker: 'Mara', text: shot.line }];
  s.dialogueIndex = 0;
  return { time: shot.time };
}

// The Keeper's Lamp — the game itself: one room, one small goal, three things
// to use. The state is plain data; the scene module paints it, the audio
// module sounds it, and main.js wires it to the mouse, the keyboard and the
// dialogue and inventory bars.
//
// The puzzle, in three moves:
//   1. take the brass key from its hook by the door,
//   2. unlock the desk drawer with it and find the box of matches,
//   3. light the oil lamp with the matches, before the ship rounds the point.
// Clicking a hotspot does the sensible thing with what you carry; selecting
// an inventory item first and then clicking a hotspot tries that item there.

import { HOTSPOTS } from './scene.js';

// The keeper's lines. Mara speaks when clicked; the rest answer what you do.
export const LINES = {
  intro: 'The storm is coming in fast. The lamp must be lit before the supply ship rounds the point.',
  keyTaken: 'A brass key, still warm from the hook. The drawer, I think.',
  keyGone: 'The hook is empty now. The key is in my satchel.',
  drawerLocked: 'Locked. The key hangs by the door — I can see it from here.',
  drawerOpened: 'The drawer gives way. A box of matches, dry as bone.',
  drawerEmpty: 'Empty now — dust and old charts.',
  lampCold: 'The lamp is cold and dark. I need a flame.',
  lampLit: 'There. Light, at last.',
  lampWon: 'The lamp burns steady. Out on the water, the ship turns toward the light.',
  lampDone: 'The lamp burns steady. We are a promise kept tonight.',
  wrongItem: 'That will not help here.',
  mara: [
    'Keep your eyes on the sea, love. It tells you everything.',
    'My grandmother kept this lamp. She said a lit lamp is a promise.',
    'The cat has the right idea. Sleep until the storm passes.',
  ],
};

// The two inventory objects, with their own little drawn icons (inline SVG,
// no files to load, so the game stays a handful of static files).
export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass key',
    svg: '<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#e8b64c" stroke-width="3.4" fill="none" stroke-linecap="round"><circle cx="12" cy="20" r="7"/><path d="M19 20 H34"/><path d="M29 20 v7 M34 20 v7"/></g><circle cx="12" cy="20" r="2.4" fill="#8a6a2a"/></svg>',
  },
  matches: {
    id: 'matches',
    name: 'Box of matches',
    svg: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="13" width="26" height="16" rx="2" fill="#b03a2e" stroke="#7a2f26" stroke-width="1.6"/><rect x="7" y="13" width="26" height="5" fill="#5d3d24"/><g stroke="#f2e3bb" stroke-width="2" stroke-linecap="round"><path d="M13 20 L20 14"/><path d="M18 22 L25 16"/><path d="M23 24 L30 18"/></g><circle cx="20" cy="14" r="1.6" fill="#ff9d3c"/><circle cx="25" cy="16" r="1.6" fill="#ff9d3c"/><circle cx="30" cy="18" r="1.6" fill="#ff9d3c"/></svg>',
  },
};

export function createGame(callbacks) {
  const state = {
    started: false,
    hasKey: false,
    drawerOpen: false,
    hasMatches: false,
    lampLit: false,
    won: false,
    hoverId: null,
    focusId: null,
    selectedId: null,
    dialogue: [],
    dialogueIndex: 0,
    maraLine: 0,
  };

  function emitDialogue() {
    const line = state.dialogue[state.dialogueIndex];
    callbacks.onDialogue(line ? line.speaker : '', line ? line.text : '', state.dialogueIndex < state.dialogue.length - 1);
    callbacks.onStatus(line ? `${line.speaker}: ${line.text}` : '');
  }

  function say(speaker, text) {
    state.dialogue = [{ speaker, text }];
    state.dialogueIndex = 0;
    emitDialogue();
  }

  function sayLines(speaker, texts) {
    state.dialogue = texts.map((text) => ({ speaker, text }));
    state.dialogueIndex = 0;
    emitDialogue();
  }

  function emitInventory() {
    callbacks.onInventory(
      (state.hasKey ? [ITEMS.key] : []).concat(state.hasMatches ? [ITEMS.matches] : []),
      state.selectedId,
    );
  }

  function refresh() {
    emitDialogue();
    emitInventory();
  }

  function takeKey() {
    state.hasKey = true;
    callbacks.onSound('pickup');
    say('Mara', LINES.keyTaken);
    refresh();
  }

  function openDrawer() {
    state.drawerOpen = true;
    state.hasMatches = true;
    callbacks.onSound('unlock');
    callbacks.onSound('pickup');
    say('Mara', LINES.drawerOpened);
    refresh();
  }

  function lightLamp() {
    state.lampLit = true;
    state.won = true;
    callbacks.onSound('strike');
    callbacks.onSound('whoosh');
    callbacks.onSound('win');
    sayLines('Mara', [LINES.lampLit, LINES.lampWon]);
    refresh();
  }

  function talkToMara() {
    const line = LINES.mara[state.maraLine % LINES.mara.length];
    state.maraLine += 1;
    callbacks.onSound('blip');
    say('Mara', line);
    refresh();
  }

  // What happens when hotspot `id` is used, optionally with inventory item `itemId`.
  function activate(id, itemId) {
    if (!state.started) return;
    // A thing already done answers the same, whatever you try to use on it.
    if (id === 'key' && state.hasKey) {
      callbacks.onSound('blip');
      say('Mara', LINES.keyGone);
      return refresh();
    }
    if (id === 'drawer' && state.drawerOpen) {
      callbacks.onSound('blip');
      say('Mara', LINES.drawerEmpty);
      return refresh();
    }
    if (id === 'lamp' && state.lampLit) {
      callbacks.onSound('blip');
      say('Mara', LINES.lampDone);
      return refresh();
    }
    if (itemId) {
      if (id === 'drawer' && itemId === 'key' && state.hasKey) return openDrawer();
      if (id === 'lamp' && itemId === 'matches' && state.hasMatches) return lightLamp();
      callbacks.onSound('blip');
      say('Mara', LINES.wrongItem);
      return refresh();
    }
    if (id === 'key') return takeKey();
    if (id === 'drawer') {
      if (!state.hasKey) {
        callbacks.onSound('blip');
        say('Mara', LINES.drawerLocked);
      } else {
        return openDrawer();
      }
    } else if (id === 'lamp') {
      if (!state.hasMatches) {
        callbacks.onSound('blip');
        say('Mara', LINES.lampCold);
      } else {
        return lightLamp();
      }
    } else if (id === 'mara') {
      return talkToMara();
    }
    refresh();
  }

  function hotspotAt(x, y) {
    for (const h of HOTSPOTS) {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    }
    return null;
  }

  return {
    state,
    // Re-emit the dialogue line and the inventory, after outside code (the
    // screenshot staging) has set the state directly.
    sync() {
      refresh();
    },
    // Begin play: the title card goes away and Mara sets the scene.
    start() {
      state.started = true;
      say('Mara', LINES.intro);
      refresh();
    },
    restart() {
      state.hasKey = false;
      state.drawerOpen = false;
      state.hasMatches = false;
      state.lampLit = false;
      state.won = false;
      state.selectedId = null;
      state.focusId = null;
      state.hoverId = null;
      say('Mara', LINES.intro);
      refresh();
    },
    advanceDialogue() {
      if (state.dialogueIndex < state.dialogue.length - 1) {
        state.dialogueIndex += 1;
        emitDialogue();
        return true;
      }
      return false;
    },
    hoverAt(x, y) {
      const h = hotspotAt(x, y);
      state.hoverId = h ? h.id : null;
      return h;
    },
    clickAt(x, y) {
      const h = hotspotAt(x, y);
      if (!h) return null;
      activate(h.id, state.selectedId);
      state.selectedId = null;
      emitInventory();
      return h;
    },
    cycleFocus(dir) {
      const ids = HOTSPOTS.map((h) => h.id);
      const at = state.focusId === null ? -1 : ids.indexOf(state.focusId);
      const next = (at + dir + ids.length) % ids.length;
      state.focusId = ids[next];
      return HOTSPOTS[next];
    },
    activateFocused() {
      if (state.focusId === null) return null;
      activate(state.focusId, state.selectedId);
      state.selectedId = null;
      emitInventory();
      return state.focusId;
    },
    selectItem(id) {
      if (id !== 'key' && id !== 'matches') return;
      if ((id === 'key' && !state.hasKey) || (id === 'matches' && !state.hasMatches)) return;
      state.selectedId = state.selectedId === id ? null : id;
      callbacks.onSound('blip');
      emitInventory();
    },
    clearHover() {
      state.hoverId = null;
    },
    // The plain state the scene painter reads each frame.
    sceneState() {
      return {
        lampLit: state.lampLit,
        drawerOpen: state.drawerOpen,
        hasKey: state.hasKey,
        hoverId: state.hoverId,
        focusId: state.focusId,
      };
    },
  };
}

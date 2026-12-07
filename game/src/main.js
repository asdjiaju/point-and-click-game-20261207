// The Keeper's Lamp — bootstrap: the stage scaling, the render loop, the
// mouse and keyboard, and the wiring between the game and the dialogue and
// inventory bars. The game is a single canvas plus two small DOM bars; the
// page loads no network resource at all.
//
// Screenshots: opening the page with ?shot=start|key|matches|end stages a
// real game state and freezes the clock, so a headless browser's screenshot
// is a render of the game's own code at a fixed moment (see shots.json).

import { createGame } from './game.js';
import { drawScene, SCENE_W, SCENE_H } from './scene.js';
import { playSound, unlockAudio, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const stage = document.getElementById('stage');
const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('tooltip');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const moreEl = document.getElementById('more');
const statusEl = document.getElementById('status');
const titleCard = document.getElementById('title-card');
const slots = {
  key: document.getElementById('slot-key'),
  matches: document.getElementById('slot-matches'),
};

// The stage is a fixed 1280x720 frame, scaled to fit the window.
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

// The dialogue and inventory bars, driven by the game.
const game = createGame({
  onDialogue(speaker, text, hasMore) {
    speakerEl.textContent = speaker;
    lineEl.textContent = text;
    moreEl.style.visibility = hasMore ? 'visible' : 'hidden';
  },
  onStatus(text) {
    statusEl.textContent = text;
  },
  onInventory(items, selectedId) {
    for (const [id, slot] of Object.entries(slots)) {
      const item = items.find((it) => it.id === id);
      slot.classList.toggle('full', Boolean(item));
      slot.classList.toggle('selected', selectedId === id);
      slot.innerHTML = item ? item.svg : '<span class="empty-hint">·</span>';
    }
  },
  onSound(name) {
    playSound(name);
  },
});

// Before play begins the bars are empty: no speaker, no line, no items.
game.sync();

// Inventory slots are clickable: select an item, then click a hotspot to use it.
for (const [id, slot] of Object.entries(slots)) {
  slot.addEventListener('click', () => {
    unlockAudio();
    game.selectItem(id);
  });
}

// The title card: click (or any key) to begin.
function begin() {
  if (titleCard.style.display === 'none') return;
  titleCard.style.display = 'none';
  unlockAudio();
  game.start();
}
titleCard.addEventListener('click', begin);

// Mouse position in the scene's own 1280x600 coordinates.
function scenePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = scenePoint(event);
  const h = game.hoverAt(p.x, p.y);
  if (h) {
    const rect = stage.getBoundingClientRect();
    const scale = rect.width / 1280;
    tooltip.style.display = 'block';
    tooltip.textContent = h.label;
    tooltip.style.left = `${(event.clientX - rect.left) / scale + 16}px`;
    tooltip.style.top = `${(event.clientY - rect.top) / scale + 12}px`;
    canvas.style.cursor = 'pointer';
  } else {
    tooltip.style.display = 'none';
    canvas.style.cursor = 'default';
  }
});
canvas.addEventListener('mouseleave', () => {
  game.clearHover();
  tooltip.style.display = 'none';
});
canvas.addEventListener('click', (event) => {
  unlockAudio();
  const p = scenePoint(event);
  const h = game.clickAt(p.x, p.y);
  if (h) tooltip.style.display = 'none';
});

// The dialogue bar: click to hear the next line, when there is one.
document.getElementById('dialogue').addEventListener('click', () => {
  game.advanceDialogue();
});

// Keyboard: Tab and arrows move the look between hotspots, Enter uses one,
// 1 and 2 pick up an inventory item, R starts over, M mutes, Esc puts an
// item back in the satchel.
window.addEventListener('keydown', (event) => {
  if (titleCard.style.display !== 'none') {
    begin();
    return;
  }
  if (event.key === 'Tab') {
    event.preventDefault();
    const h = game.cycleFocus(event.shiftKey ? -1 : 1);
    if (h) tooltip.style.display = 'none';
    return;
  }
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    event.preventDefault();
    game.cycleFocus(1);
    return;
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    event.preventDefault();
    game.cycleFocus(-1);
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (!game.advanceDialogue()) game.activateFocused();
    return;
  }
  if (event.key === '1') game.selectItem('key');
  else if (event.key === '2') game.selectItem('matches');
  else if (event.key === 'r' || event.key === 'R') game.restart();
  else if (event.key === 'm' || event.key === 'M') toggleMute();
  else if (event.key === 'Escape') game.selectItem(game.state.selectedId);
});

// The clock. A ?shot= in the URL stages a scene and freezes the clock there;
// otherwise it runs free from the moment the page loads.
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
let frozenTime = null;
if (shotName) {
  const staged = stageShot(shotName, game);
  frozenTime = staged.time;
  titleCard.style.display = 'none';
  game.sync();
}

const startedAt = performance.now();
function frame(now) {
  const t = frozenTime ?? (now - startedAt) / 1000;
  drawScene(ctx, game.sceneState(), t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

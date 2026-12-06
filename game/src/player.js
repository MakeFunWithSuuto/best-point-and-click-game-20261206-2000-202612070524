// Pell on the move: she turns and sets off the instant a click lands, walks a straight line over
// the floor at a speed that grows with her depth scale, and runs when the click was a double one.
import { RUN_FACTOR, WALK_SPEED } from './config.js';
import { clampToFloor, depthScale } from './walkmesh.js';

export function createPlayer(x, y, face) {
  return { x, y, face, target: null, running: false, walk: 0, moving: false, reach: 0, reachTimer: 0, talking: false, onArrive: null };
}

/** Send Pell toward (x, y) on `scene`'s floor; `onArrive` runs once she gets there. */
export function walkTo(player, scene, x, y, running, onArrive) {
  const [tx, ty] = clampToFloor(scene.floor, x, y);
  if (player.onArrive && player.onArrive !== onArrive) player.onArrive.cancelled = true;
  player.target = [tx, ty];
  player.running = running;
  player.onArrive = onArrive ?? null;
  if (Math.abs(tx - player.x) > 2) player.face = tx > player.x ? 1 : -1;
}

export function placePlayer(player, x, y, face) {
  player.x = x;
  player.y = y;
  player.face = face;
  player.target = null;
  player.moving = false;
  player.onArrive = null;
}

/** Pell reaches out for a moment (taking or using something). */
export function reachOut(player) {
  player.reachTimer = 0.45;
}

export function updatePlayer(player, scene, dt) {
  if (player.reachTimer > 0) {
    player.reachTimer -= dt;
    player.reach = Math.min(1, player.reach + dt * 8);
  } else player.reach = Math.max(0, player.reach - dt * 5);

  if (!player.target) {
    player.moving = false;
    return;
  }
  const [tx, ty] = player.target;
  const dx = tx - player.x;
  const dy = ty - player.y;
  const dist = Math.hypot(dx, dy);
  const scale = depthScale(scene, player.y);
  const speed = WALK_SPEED * scale * (player.running ? RUN_FACTOR : 1);
  const step = speed * dt;
  if (dist <= step) {
    player.x = tx;
    player.y = ty;
    player.target = null;
    player.moving = false;
    const done = player.onArrive;
    player.onArrive = null;
    if (done && !done.cancelled) done();
    return;
  }
  player.moving = true;
  player.x += (dx / dist) * step;
  player.y += (dy / dist) * step;
  player.walk += dt * (player.running ? 15 : 9.5);
  if (Math.abs(dx) > 1) player.face = dx > 0 ? 1 : -1;
}

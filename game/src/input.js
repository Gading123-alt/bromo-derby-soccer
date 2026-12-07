// Bromo Derby — keyboard and mouse input, with edge detection (pressed this
// frame) so taps like shoot-release and pass never fire twice.
const keysDown = new Set();
const keysPressed = new Set();
const mouse = { x: 640, y: 360, down: false, pressed: false, released: false, inside: false };

export const input = {
  keysDown,
  keysPressed,
  mouse,
  /** True while any of the given codes is held. */
  held(...codes) {
    return codes.some((code) => keysDown.has(code));
  },
  /** True only on the frame the key went down. */
  pressed(...codes) {
    return codes.some((code) => keysPressed.has(code));
  },
  /** Movement vector from WASD or the arrow keys, normalised. */
  moveVector() {
    let x = 0;
    let y = 0;
    if (keysDown.has('KeyA') || keysDown.has('ArrowLeft')) x -= 1;
    if (keysDown.has('KeyD') || keysDown.has('ArrowRight')) x += 1;
    if (keysDown.has('KeyW') || keysDown.has('ArrowUp')) y -= 1;
    if (keysDown.has('KeyS') || keysDown.has('ArrowDown')) y += 1;
    if (x !== 0 && y !== 0) {
      const len = Math.hypot(x, y);
      x /= len;
      y /= len;
    }
    return { x, y };
  },
  /** Sprint is held while either Shift key is down. */
  sprinting() {
    return keysDown.has('ShiftLeft') || keysDown.has('ShiftRight');
  },
  /** Shooting is held while Space, X or the mouse button is down. */
  shootingHeld() {
    return keysDown.has('Space') || keysDown.has('KeyX') || mouse.down;
  },
  /** Shooting was released this frame (Space, X or mouse button). */
  shootingReleased() {
    return keysPressed.has('SpaceUp') || keysPressed.has('KeyXUp') || mouse.released;
  },
  /** Clear the one-frame edge flags; called at the end of every step. */
  endFrame() {
    keysPressed.clear();
    mouse.pressed = false;
    mouse.released = false;
  },
};

/** Wire the listeners onto the canvas; coordinates are converted to game space. */
export function attachInput(canvas, toGameCoords) {
  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) {
      keysDown.add(event.code);
      keysPressed.add(event.code);
    }
  });
  window.addEventListener('keyup', (event) => {
    keysDown.delete(event.code);
    // A release is its own one-frame edge, named so the shooter can see it.
    keysPressed.add(`${event.code}Up`);
  });
  window.addEventListener('blur', () => {
    keysDown.clear();
    mouse.down = false;
  });
  canvas.addEventListener('mousemove', (event) => {
    const point = toGameCoords(event.clientX, event.clientY);
    mouse.x = point.x;
    mouse.y = point.y;
    mouse.inside = true;
  });
  canvas.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    const point = toGameCoords(event.clientX, event.clientY);
    mouse.x = point.x;
    mouse.y = point.y;
    mouse.down = true;
    mouse.pressed = true;
  });
  window.addEventListener('mouseup', (event) => {
    if (event.button !== 0 || !mouse.down) return;
    mouse.down = false;
    mouse.released = true;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}

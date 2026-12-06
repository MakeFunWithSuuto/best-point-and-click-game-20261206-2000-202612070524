// Mouse and keyboard, mapped into the 1280x720 logical canvas. The pointer is tracked for hover,
// clicks go to the click handler, keys to the key handler. Holding Space shows every hotspot.

export function attachInput(canvas, handlers) {
  const pointer = { x: 640, y: 360, inside: false, right: false };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return [((event.clientX - rect.left) / rect.width) * 1280, ((event.clientY - rect.top) / rect.height) * 720];
  }

  canvas.addEventListener('pointermove', (event) => {
    [pointer.x, pointer.y] = toLogical(event);
    pointer.inside = true;
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    [pointer.x, pointer.y] = toLogical(event);
    pointer.inside = true;
    const right = event.button === 2;
    handlers.click(pointer.x, pointer.y, { right, double: event.detail >= 2 });
    event.preventDefault();
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', (event) => {
    if (handlers.key(event.code, event.repeat)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    handlers.keyUp?.(event.code);
  });
  return pointer;
}

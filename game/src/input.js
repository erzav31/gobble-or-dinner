// Gobble or Dinner — keyboard + mouse input: WASD/arrows to run, Shift to sprint,
// Space to dash, E to hide in hay, M to mute, R to restart, click-to-move with the mouse.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: 0, y: 0, down: false, clicked: false };
    this.pressed = new Set();
    this.canvas = canvas;
    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
      if (!event.repeat) this.pressed.add(event.key.toLowerCase());
      this.keys.add(event.key.toLowerCase());
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    canvas.addEventListener('mousemove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
      this.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
    });
    canvas.addEventListener('mousedown', (event) => {
      this.mouse.down = true;
      this.mouse.clicked = true;
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
      this.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
    });
    window.addEventListener('mouseup', () => { this.mouse.down = false; });
    window.addEventListener('blur', () => { this.keys.clear(); });
  }

  /** Direction vector from keys, or toward the mouse while it is held. */
  moveVector(player) {
    let x = 0;
    let y = 0;
    if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) x += 1;
    if (this.keys.has('w') || this.keys.has('arrowup')) y -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) y += 1;
    if (x === 0 && y === 0 && this.mouse.down && player) {
      const dx = this.mouse.x - player.x;
      const dy = this.mouse.y - player.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 12) { x = dx / distance; y = dy / distance; }
    }
    const length = Math.hypot(x, y);
    if (length > 1) { x /= length; y /= length; }
    return { x, y };
  }

  sprinting() { return this.keys.has('shift'); }
  dashPressed() { return this.consume(' '); }
  hidePressed() { return this.consume('e'); }
  restartPressed() { return this.consume('r'); }
  mutePressed() { return this.consume('m'); }
  anyPressed() { return this.consume('enter') || this.mouse.clicked; }

  consume(key) {
    if (this.pressed.has(key)) {
      this.pressed.delete(key);
      if (key === 'enter') this.mouse.clicked = false;
      return true;
    }
    if (key === 'enter' && this.mouse.clicked) {
      this.mouse.clicked = false;
      return true;
    }
    return false;
  }

  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
  }
}

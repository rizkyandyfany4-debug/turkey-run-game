/* input.js — keyboard and mouse, kept in one place.
   Space / Up / W jumps, Down / S ducks and hides, Left / Right nudge the
   run slower or into a sprint, Enter starts and restarts, M mutes.
   The mouse clicks the on-screen buttons. Every key press is also an
   "action" the game can react to on menus. */

const Input = {
  keys: {},
  pressed: {},
  mouseX: 0,
  mouseY: 0,
  mouseClicked: false,
  clickX: 0,
  clickY: 0,

  isDown(code) {
    return !!this.keys[code];
  },

  /* True only on the frame the key went down, then it clears itself. */
  wasPressed(code) {
    return !!this.pressed[code];
  },

  jumpHeld() {
    return this.isDown('Space') || this.isDown('ArrowUp') || this.isDown('KeyW');
  },

  duckHeld() {
    return this.isDown('ArrowDown') || this.isDown('KeyS');
  },

  sprintHeld() {
    return this.isDown('ArrowRight') || this.isDown('KeyD');
  },

  slowHeld() {
    return this.isDown('ArrowLeft') || this.isDown('KeyA');
  },

  confirmPressed() {
    return this.wasPressed('Enter') || this.wasPressed('Space') || this.mouseClicked;
  },

  endFrame() {
    this.pressed = {};
    this.mouseClicked = false;
  },

  attach(canvas) {
    const self = this;
    window.addEventListener('keydown', function (event) {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(event.code) !== -1) {
        event.preventDefault();
      }
      if (!event.repeat) self.pressed[event.code] = true;
      self.keys[event.code] = true;
    });
    window.addEventListener('keyup', function (event) {
      self.keys[event.code] = false;
    });
    canvas.addEventListener('mousemove', function (event) {
      const rect = canvas.getBoundingClientRect();
      self.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
      self.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
    });
    canvas.addEventListener('mousedown', function (event) {
      const rect = canvas.getBoundingClientRect();
      self.clickX = (event.clientX - rect.left) * (canvas.width / rect.width);
      self.clickY = (event.clientY - rect.top) * (canvas.height / rect.height);
      self.mouseClicked = true;
    });
  },
};

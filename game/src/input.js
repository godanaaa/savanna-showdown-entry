// Savanna Showdown — mouse and keyboard input.
// The game hands this module a list of clickable regions each frame; clicks
// resolve to the region's id, and keys resolve to named actions.

export class Input {
  constructor(canvas, onAction) {
    this.canvas = canvas;
    this.onAction = onAction;
    this.regions = [];
    this.hover = null;

    canvas.addEventListener('click', (event) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (event.clientX - rect.left) * scaleX;
      const y = (event.clientY - rect.top) * scaleY;
      for (const region of this.regions) {
        if (x >= region.x && x <= region.x + region.w && y >= region.y && y <= region.y + region.h) {
          this.onAction(region.id, region.data);
          return;
        }
      }
    });

    canvas.addEventListener('mousemove', (event) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (event.clientX - rect.left) * scaleX;
      const y = (event.clientY - rect.top) * scaleY;
      this.hover = null;
      for (const region of this.regions) {
        if (x >= region.x && x <= region.x + region.w && y >= region.y && y <= region.y + region.h) {
          this.hover = region.id;
          break;
        }
      }
      canvas.style.cursor = this.hover ? 'pointer' : 'default';
    });

    window.addEventListener('keydown', (event) => {
      const key = event.key;
      if (key === 'ArrowLeft' || key === 'ArrowUp') {
        event.preventDefault();
        this.onAction('select-prev');
      } else if (key === 'ArrowRight' || key === 'ArrowDown' || key === 'Tab') {
        event.preventDefault();
        this.onAction('select-next');
      } else if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        this.onAction('confirm');
      } else if (key === 'h' || key === 'H') {
        this.onAction('help');
      } else if (key === 'r' || key === 'R') {
        this.onAction('restart');
      } else if (key === 'Escape') {
        this.onAction('title');
      } else if (key === 'n' || key === 'N') {
        this.onAction('next');
      }
    });
  }

  /** Replace the clickable regions for the current screen. */
  setRegions(regions) {
    this.regions = regions;
  }
}

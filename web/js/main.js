import { renderTextToCanvas } from './text-renderer.js';
import { RippleSim } from './ripple-sim.js';
import { Display } from './display.js';
import { createInputHandler } from './input.js';

const canvas = document.getElementById('ripple-canvas');
const dpr = window.devicePixelRatio || 1;
const SIM_SCALE = 0.5;

let gl, rippleSim, display, input;
let simWidth, simHeight;

function init() {
    gl = canvas.getContext('webgl', { preserveDrawingBuffer: false });
    if (!gl) return alert('WebGL not supported');

    resize();
    input = createInputHandler(canvas, (x, y, r, s) => rippleSim.addDrop(x, y, r, s));
    window.addEventListener('resize', resize);
    requestAnimationFrame(loop);
}

function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';

    simWidth = Math.floor(w * SIM_SCALE);
    simHeight = Math.floor(h * SIM_SCALE);

    if (rippleSim) {
        rippleSim.resize(simWidth, simHeight);
    } else {
        rippleSim = new RippleSim(gl, simWidth, simHeight);
    }

    if (!display) display = new Display(gl);
    display.setTextCanvas(renderTextToCanvas(canvas.width, canvas.height));
}

function loop() {
    rippleSim.step();

    const held = input.getContinuousDrop();
    if (held) rippleSim.addDrop(held.x, held.y, held.radius, held.strength);

    display.render(rippleSim.getCurrentTexture(), simWidth, simHeight);
    requestAnimationFrame(loop);
}

document.fonts.ready.then(init);

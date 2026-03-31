export function createInputHandler(canvas, onDrop) {
    let lastX = -1;
    let lastY = -1;
    let mouseDown = false;

    function normalize(clientX, clientY) {
        return {
            x: clientX / window.innerWidth,
            y: 1.0 - clientY / window.innerHeight
        };
    }

    function dropFromMovement(nx, ny, speedScale, maxStrength) {
        if (lastX < 0) return;
        const dx = nx - lastX;
        const dy = ny - lastY;
        const speed = Math.sqrt(dx * dx + dy * dy);
        const strength = Math.min(speed * speedScale, maxStrength);
        if (strength > 0.01) {
            onDrop(nx, ny, 0.02, strength);
        }
    }

    canvas.addEventListener('mousemove', (e) => {
        const { x, y } = normalize(e.clientX, e.clientY);
        dropFromMovement(x, y, 8, 0.4);
        lastX = x;
        lastY = y;
    });

    canvas.addEventListener('mousedown', (e) => {
        mouseDown = true;
        const { x, y } = normalize(e.clientX, e.clientY);
        onDrop(x, y, 0.03, 0.5);
    });

    canvas.addEventListener('mouseup', () => { mouseDown = false; });

    canvas.addEventListener('mouseleave', () => {
        lastX = -1;
        lastY = -1;
        mouseDown = false;
    });

    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.touches[0];
        const { x, y } = normalize(t.clientX, t.clientY);
        onDrop(x, y, 0.03, 0.5);
        lastX = x;
        lastY = y;
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const t = e.touches[0];
        const { x, y } = normalize(t.clientX, t.clientY);
        dropFromMovement(x, y, 10, 0.5);
        lastX = x;
        lastY = y;
    }, { passive: false });

    canvas.addEventListener('touchend', () => {
        lastX = -1;
        lastY = -1;
    });

    return {
        getContinuousDrop() {
            if (mouseDown && lastX >= 0) {
                return { x: lastX, y: lastY, radius: 0.025, strength: 0.15 };
            }
            return null;
        }
    };
}

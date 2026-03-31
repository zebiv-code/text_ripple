import { createProgram, createQuadBuffer, drawQuad, createTexture } from './gl-utils.js';
import { FULLSCREEN_VERT, DISPLAY_FRAG } from './shaders.js';

const REFRACTION_STRENGTH = 0.035;

export class Display {
    constructor(gl) {
        this.gl = gl;
        this.program = createProgram(gl, FULLSCREEN_VERT, DISPLAY_FRAG);
        this.quadBuffer = createQuadBuffer(gl);
        this.textTexture = null;
    }

    setTextCanvas(canvas) {
        const gl = this.gl;
        if (this.textTexture) gl.deleteTexture(this.textTexture);
        this.textTexture = createTexture(gl, canvas);
    }

    render(rippleTexture, simWidth, simHeight) {
        const gl = this.gl;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
        gl.useProgram(this.program.program);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.textTexture);
        gl.uniform1i(this.program.uniforms.u_text, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, rippleTexture);
        gl.uniform1i(this.program.uniforms.u_ripple, 1);

        gl.uniform2f(this.program.uniforms.u_texelSize,
            1.0 / simWidth, 1.0 / simHeight);
        gl.uniform1f(this.program.uniforms.u_refractionStrength, REFRACTION_STRENGTH);

        drawQuad(gl, this.program, this.quadBuffer);
    }
}

import { createProgram, createQuadBuffer, drawQuad, createFBO, destroyFBO, getFloatTexType } from './gl-utils.js';
import { FULLSCREEN_VERT, RIPPLE_UPDATE_FRAG, DROP_FRAG } from './shaders.js';

const DAMPING = 0.985;
const FBO_COUNT = 3;

export class RippleSim {
    constructor(gl, width, height) {
        this.gl = gl;
        this.width = width;
        this.height = height;
        this.texType = getFloatTexType(gl);
        this.quadBuffer = createQuadBuffer(gl);
        this.updateProgram = createProgram(gl, FULLSCREEN_VERT, RIPPLE_UPDATE_FRAG);
        this.dropProgram = createProgram(gl, FULLSCREEN_VERT, DROP_FRAG);
        this.fbos = Array.from({ length: FBO_COUNT }, () =>
            createFBO(gl, width, height, this.texType)
        );
        this.current = 0;
    }

    fboAt(offset) {
        return this.fbos[(this.current + offset) % FBO_COUNT];
    }

    step() {
        const gl = this.gl;
        const prev = this.fboAt(1);
        const curr = this.fboAt(2);
        const next = this.fboAt(0);

        gl.bindFramebuffer(gl.FRAMEBUFFER, next.framebuffer);
        gl.viewport(0, 0, this.width, this.height);
        gl.useProgram(this.updateProgram.program);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, curr.texture);
        gl.uniform1i(this.updateProgram.uniforms.u_current, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, prev.texture);
        gl.uniform1i(this.updateProgram.uniforms.u_previous, 1);

        gl.uniform2f(this.updateProgram.uniforms.u_texelSize,
            1.0 / this.width, 1.0 / this.height);
        gl.uniform1f(this.updateProgram.uniforms.u_damping, DAMPING);

        drawQuad(gl, this.updateProgram, this.quadBuffer);
        this.current = (this.current + 1) % FBO_COUNT;
    }

    addDrop(x, y, radius, strength) {
        const gl = this.gl;
        const idx = (this.current + 2) % FBO_COUNT;
        const target = this.fbos[idx];
        const temp = createFBO(gl, this.width, this.height, this.texType);

        gl.bindFramebuffer(gl.FRAMEBUFFER, temp.framebuffer);
        gl.viewport(0, 0, this.width, this.height);
        gl.useProgram(this.dropProgram.program);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, target.texture);
        gl.uniform1i(this.dropProgram.uniforms.u_texture, 0);
        gl.uniform2f(this.dropProgram.uniforms.u_center, x, y);
        gl.uniform1f(this.dropProgram.uniforms.u_radius, radius);
        gl.uniform1f(this.dropProgram.uniforms.u_strength, strength);

        drawQuad(gl, this.dropProgram, this.quadBuffer);

        this.fbos[idx] = temp;
        destroyFBO(gl, target);
    }

    getCurrentTexture() {
        return this.fboAt(2).texture;
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        const gl = this.gl;
        for (let i = 0; i < FBO_COUNT; i++) {
            destroyFBO(gl, this.fbos[i]);
            this.fbos[i] = createFBO(gl, width, height, this.texType);
        }
        this.current = 0;
    }
}

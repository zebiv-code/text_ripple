export const FULLSCREEN_VERT = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
}`;

export const RIPPLE_UPDATE_FRAG = `
precision highp float;
uniform sampler2D u_current;
uniform sampler2D u_previous;
uniform vec2 u_texelSize;
uniform float u_damping;
varying vec2 v_uv;

void main() {
    float curr = texture2D(u_current, v_uv).r;
    float prev = texture2D(u_previous, v_uv).r;

    float left  = texture2D(u_current, v_uv + vec2(-u_texelSize.x, 0.0)).r;
    float right = texture2D(u_current, v_uv + vec2( u_texelSize.x, 0.0)).r;
    float up    = texture2D(u_current, v_uv + vec2(0.0,  u_texelSize.y)).r;
    float down  = texture2D(u_current, v_uv + vec2(0.0, -u_texelSize.y)).r;

    float next = (left + right + up + down) * 0.5 - prev;
    next *= u_damping;

    gl_FragColor = vec4(next, next, next, 1.0);
}`;

export const DROP_FRAG = `
precision highp float;
uniform sampler2D u_texture;
uniform vec2 u_center;
uniform float u_radius;
uniform float u_strength;
varying vec2 v_uv;

void main() {
    float val = texture2D(u_texture, v_uv).r;
    float dist = distance(v_uv, u_center);
    float drop = u_strength * smoothstep(u_radius, 0.0, dist);
    gl_FragColor = vec4(val + drop, 0.0, 0.0, 1.0);
}`;

export const DISPLAY_FRAG = `
precision highp float;
uniform sampler2D u_text;
uniform sampler2D u_ripple;
uniform vec2 u_texelSize;
uniform float u_refractionStrength;
varying vec2 v_uv;

void main() {
    float h = texture2D(u_ripple, v_uv).r;
    float hL = texture2D(u_ripple, v_uv + vec2(-u_texelSize.x, 0.0)).r;
    float hR = texture2D(u_ripple, v_uv + vec2( u_texelSize.x, 0.0)).r;
    float hU = texture2D(u_ripple, v_uv + vec2(0.0,  u_texelSize.y)).r;
    float hD = texture2D(u_ripple, v_uv + vec2(0.0, -u_texelSize.y)).r;

    vec2 gradient = vec2(hR - hL, hU - hD);
    vec2 textUV = vec2(v_uv.x, 1.0 - v_uv.y);
    vec2 displaced = textUV + gradient * u_refractionStrength;

    vec3 color = texture2D(u_text, displaced).rgb;

    float light = 1.0 + h * 0.15;
    color *= light;

    float edgeLight = abs(gradient.x) + abs(gradient.y);
    color += edgeLight * 0.3;

    gl_FragColor = vec4(color, 1.0);
}`;

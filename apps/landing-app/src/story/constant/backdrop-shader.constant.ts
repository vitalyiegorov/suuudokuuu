import { BACKDROP_GLSL } from './backdrop-glsl.constant.ts';

export const BACKDROP_SHADER = {
    vertex: `
precision highp float;

in vec3 position;

out vec2 vPoint;

void main() {
    vPoint = position.xy;
    gl_Position = vec4(position.xy, 1.0, 1.0);
}
`,
    fragment: `
precision highp float;
${BACKDROP_GLSL}
in vec2 vPoint;

out vec4 outColor;

void main() {
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;

    outColor = vec4(pow(readBackdrop(vPoint), vec3(1.0 / 2.2)) + grain / 160.0, 1.0);
}
`
};

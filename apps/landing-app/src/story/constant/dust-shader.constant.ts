export const DUST_SHADER = {
    vertex: `
precision highp float;

uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform vec3 cameraPosition;
uniform float uTime;
uniform float uSize;

in vec3 position;

out float vShine;

void main() {
    vec3 drift = vec3(sin(uTime * 0.11 + position.y), uTime * 0.12 + position.x * 0.1, cos(uTime * 0.09 + position.x));
    vec3 cell = mod(position + drift - cameraPosition * vec3(0.0, 1.0, 0.0) + 20.0, 40.0) - 20.0;
    vec3 world = vec3(cell.x, cell.y + cameraPosition.y, cell.z * 0.5 + 2.0);

    vShine = 0.35 + 0.65 * abs(sin(uTime * 0.5 + position.x * 7.0));
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
    gl_PointSize = uSize * (1.0 + fract(position.z * 3.7) * 1.6) / gl_Position.w;
}
`,
    fragment: `
precision mediump float;

uniform vec3 uHalo;

in float vShine;

out vec4 outColor;

void main() {
    vec2 corner = gl_PointCoord * 2.0 - 1.0;
    float fall = max(0.0, 1.0 - dot(corner, corner));

    outColor = vec4((uHalo * 2.0 + 0.05) * fall * fall * vShine, 1.0);
}
`
};

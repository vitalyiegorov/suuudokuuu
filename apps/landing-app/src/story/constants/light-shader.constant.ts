export const BACKDROP_GLSL = `
uniform vec3 uTop;
uniform vec3 uBottom;
uniform vec3 uHalo;
uniform vec2 uCenter;
uniform float uAspect;

vec3 readBackdrop(vec2 point) {
    vec2 away = (point - uCenter) * vec2(max(uAspect, 0.7), 1.0);

    return mix(uBottom, uTop, point.y * 0.5 + 0.5) + uHalo * exp(-dot(away, away) * 1.35);
}
`;

export const GLOW_VERTEX_SHADER = `
precision highp float;

uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform vec3 cameraPosition;
uniform vec2 uFog;

in vec3 position;
in vec4 aPlace;
in vec4 aLight;
in vec3 aMark;

out vec2 vCorner;
out vec3 vColor;

void main() {
    float glow = max(0.0, aLight.a - 0.12);
    float size = aPlace.w * (1.4 + min(glow, 1.6) * 1.7) * step(0.001, glow);
    vec3 world = aPlace.xyz + (vec4(position.xy, 0.0, 0.0) * viewMatrix).xyz * size + normalize(cameraPosition - aPlace.xyz) * (0.35 + 0.6 * max(1.0, aMark.z)) * aPlace.w;
    float haze = 1.0 - smoothstep(uFog.x, uFog.y, distance(cameraPosition, aPlace.xyz));

    vCorner = position.xy;
    vColor = aLight.rgb * min(glow, 1.6) * 0.2 * haze;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;

export const GLOW_FRAGMENT_SHADER = `
precision mediump float;

in vec2 vCorner;
in vec3 vColor;

out vec4 outColor;

void main() {
    float away = dot(vCorner, vCorner);
    float fall = max(0.0, 1.0 - away);
    float hollow = 0.35 + 0.65 * smoothstep(0.0, 0.3, away);

    outColor = vec4(pow(vColor * fall * fall * fall * hollow, vec3(0.72)), 1.0);
}
`;

export const DUST_VERTEX_SHADER = `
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
`;

export const DUST_FRAGMENT_SHADER = `
precision mediump float;

uniform vec3 uHalo;

in float vShine;

out vec4 outColor;

void main() {
    vec2 corner = gl_PointCoord * 2.0 - 1.0;
    float fall = max(0.0, 1.0 - dot(corner, corner));

    outColor = vec4((uHalo * 2.0 + 0.05) * fall * fall * vShine, 1.0);
}
`;

export const BACKDROP_VERTEX_SHADER = `
precision highp float;

in vec3 position;

out vec2 vPoint;

void main() {
    vPoint = position.xy;
    gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;

export const BACKDROP_FRAGMENT_SHADER = `
precision highp float;
${BACKDROP_GLSL}
in vec2 vPoint;

out vec4 outColor;

void main() {
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;

    outColor = vec4(pow(readBackdrop(vPoint), vec3(1.0 / 2.2)) + grain / 160.0, 1.0);
}
`;

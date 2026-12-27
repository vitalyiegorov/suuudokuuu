export const GLOW_SHADER = {
    vertex: `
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
`,
    fragment: `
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
`
};

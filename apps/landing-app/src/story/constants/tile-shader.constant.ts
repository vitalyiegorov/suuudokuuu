import { BACKDROP_GLSL } from './light-shader.constant.ts';

export const TILE_VERTEX_SHADER = `
precision highp float;

uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;

in vec3 position;
in vec4 aPlace;
in vec4 aTurn;
in vec4 aLight;
in vec3 aMark;

centroid out vec3 vLocal;
out vec3 vWorld;
out vec4 vLight;
out vec4 vTurn;
out vec3 vScreen;
flat out vec3 vMark;

vec3 turn(vec4 q, vec3 v) {
    return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}

void main() {
    vec3 local = position * vec3(1.0, 1.0, aMark.z);
    vec3 world = aPlace.xyz + turn(aTurn, local * aPlace.w);

    vLocal = position;
    vWorld = world;
    vLight = aLight;
    vTurn = aTurn;
    vMark = aMark;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
    vScreen = gl_Position.xyw;
}
`;

export const TILE_FRAGMENT_SHADER = `
precision highp float;

${BACKDROP_GLSL}
uniform vec3 cameraPosition;
uniform vec2 uFog;
uniform sampler2D uDigits;

centroid in vec3 vLocal;
in vec3 vWorld;
in vec4 vLight;
in vec4 vTurn;
in vec3 vScreen;
flat in vec3 vMark;

out vec4 outColor;

const vec3 SUN = normalize(vec3(-0.45, 0.8, 0.62));
const vec3 SUN_RIGHT = normalize(cross(vec3(0.0, 1.0, 0.0), SUN));
const vec3 SUN_UP = cross(SUN, SUN_RIGHT);
const float HALF = 0.475;
const float ROUND = 0.13;

vec3 turnBack(vec4 q, vec3 v) {
    return v + 2.0 * cross(-q.xyz, cross(-q.xyz, v) + q.w * v);
}

vec3 turnOut(vec4 q, vec3 v) {
    return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}

float readWindow(vec3 ray) {
    float ahead = dot(ray, SUN);
    vec2 spot = abs(vec2(dot(ray, SUN_RIGHT), dot(ray, SUN_UP))) / max(ahead, 0.05);

    return step(0.0, ahead) * (1.0 - smoothstep(0.3, 0.75, spot.x)) * (1.0 - smoothstep(0.2, 0.6, spot.y));
}

vec2 readSlot(float digit) {
    return vec2(mod(digit - 1.0, 3.0) - 1.0, 1.0 - floor((digit - 1.0) / 3.0)) * 0.19;
}

float readDigit(vec2 uv, float digit) {
    vec2 inside = step(abs(uv - 0.5), vec2(0.5));
    float column = mod(digit - 1.0, 5.0);
    float row = floor((digit - 1.0) / 5.0);
    vec2 atlas = vec2((column + uv.x) / 5.0, 1.0 - (row + 1.0 - uv.y) / 2.0);

    return texture(uDigits, atlas).r * inside.x * inside.y;
}

void main() {
    vec3 localNormal = normalize(max(abs(vLocal) - (HALF - ROUND), 0.0001) * sign(vLocal));
    vec3 normal = turnOut(vTurn, localNormal);
    vec3 toEye = cameraPosition - vWorld;
    float far = length(toEye);
    vec3 view = toEye / far;
    vec3 face = abs(localNormal);
    vec3 localView = turnBack(vTurn, view);
    vec2 uv = vLocal.xy;
    float side = sign(localNormal.z);
    float inked = step(0.0, localNormal.z) * step(max(face.x, face.y), face.z);
    float outer = floor(fract(vMark.x) * 100.0 + 0.5) - 1.0;
    vec2 slant = localView.xy / max(0.35, abs(localView.z));

    if (face.x > face.y && face.x > face.z) {
        side = sign(localNormal.x);
        uv = vec2(vLocal.y * side, vLocal.z);
        slant = vec2(localView.y * side, localView.z) / max(0.35, abs(localView.x));
    } else if (face.y > face.z) {
        side = sign(localNormal.y);
        uv = vec2(-vLocal.x * side, vLocal.z);
        slant = vec2(-localView.x * side, localView.z) / max(0.35, abs(localView.y));
    } else {
        uv.x *= side;
        slant.x *= side;
    }

    if (outer >= 0.0 && outer < 27.0) {
        float axis = face.z >= max(face.x, face.y) ? floor(outer / 9.0) : face.y > face.x ? mod(floor(outer / 3.0), 3.0) : mod(outer, 3.0);
        float onEdge = 1.0 - step(0.5, abs(axis - (side > 0.0 ? 2.0 : 1.0)));
        inked = max(inked, onEdge * (face.z >= max(face.x, face.y) ? 1.0 : smoothstep(0.8, 1.0, vMark.z)));
    }

    float facing = clamp(dot(normal, view), 0.0, 1.0);
    float edge = max(abs(uv.x), abs(uv.y));
    float pane = 1.0 - smoothstep(0.2, 0.49, edge);
    vec2 deep = uv - slant * 0.16;
    float core = exp(-dot(deep, deep) * 7.0);
    float day = dot(normal, SUN) * 0.5 + 0.5;
    vec3 mirror = reflect(-view, normal);
    vec3 inner = refract(-localView, localNormal, 0.68);
    vec3 reach = (sign(inner) * HALF - vLocal) / (abs(inner) + 0.0001) * sign(inner);
    float path = clamp(min(reach.x, min(reach.y, reach.z)), 0.0, 1.5);
    vec3 leave = vLocal + inner * path;
    vec3 back = abs(leave);
    float corner = back.x + back.y + back.z - max(back.x, max(back.y, back.z)) - min(back.x, min(back.y, back.z));
    float seam = smoothstep(0.33, 0.44, corner);
    float gather = max(0.0, 0.5 - 0.9 * dot(leave, turnBack(vTurn, SUN)));
    float sunk = face.z > 0.5 ? 1.0 : smoothstep(-0.6, 0.25, vLocal.z);
    vec3 tint = vLight.rgb;
    float glow = vLight.a;
    vec3 pure = tint / max(0.001, max(tint.r, max(tint.g, tint.b)));

    vec3 color = tint * (0.08 + 0.6 * day * day + 0.95 * gather * gather) * mix(vec3(1.0), pure, 0.45 * path);
    color *= (0.45 + 0.55 * sunk) * (0.72 + 0.28 * pane);
    color += (tint * 0.55 + uHalo * 0.35) * seam * gather * 0.8;
    color += tint * core * (0.3 + glow * 1.7);
    color += tint * glow * 0.55 * pane;

    float fresnel = 0.05 + 0.6 * pow(1.0 - facing, 4.0);
    vec3 sky = mix(uHalo * 0.6, uHalo * 3.0 + tint * 0.5 + 0.02, smoothstep(-0.5, 0.9, mirror.y));
    color += sky * fresnel;
    color += (vec3(0.8, 0.9, 1.0) * 0.55 + tint * 0.8) * readWindow(mirror) * (0.1 + 1.2 * fresnel) * (1.0 - 0.6 * pane);

    float pencil = step(0.4, fract(vMark.x));
    float bold = clamp((fract(vMark.x) - 0.5) * 5.0, 0.0, 1.0);
    float ink = readDigit((uv - slant * 0.07 - readSlot(floor(vMark.x)) * pencil * (1.0 - 0.2 * bold)) / mix(0.86, mix(0.46, 0.64, bold), pencil) + 0.5, floor(vMark.x)) * vMark.y * inked;
    float strength = dot(tint, vec3(0.3, 0.6, 0.1));
    float lightness = strength / max(0.001, max(tint.r, max(tint.g, tint.b)));
    vec3 inkColor = mix(vec3(0.95, 0.97, 1.0) * (1.0 + glow * 0.3), vec3(0.02, 0.014, 0.004), smoothstep(0.385, 0.395, lightness) * smoothstep(0.085, 0.1, strength));
    color = mix(color, inkColor, ink);

    color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
    color = mix(clamp(color, 0.0, 1.0), readBackdrop(vScreen.xy / vScreen.z), smoothstep(uFog.x, uFog.y, far));
    outColor = vec4(pow(color, vec3(1.0 / 2.2)), 1.0);
}
`;

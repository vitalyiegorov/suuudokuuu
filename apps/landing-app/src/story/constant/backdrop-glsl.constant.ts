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

import * as THREE from "three";

/**
 * The blue wave on the back of the business card, drawn behind everything:
 * one bright edge over a deep blue sheet, and two folds of light on the left.
 * x runs left to right and y bottom to top, both 0 to 1 across the screen.
 */
export function createWave() {
  const uniforms = {
    time: { value: 0 },
    glow: { value: 1 },
    pointer: { value: new THREE.Vector2() },
    step: { value: 0 },
  };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms,
      vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 1., 1.); }",
      fragmentShader: `
        varying vec2 at;
        uniform float time, glow, step;
        uniform vec2 pointer;

        float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

        // A band of light between two heights, brightest along its lower edge.
        vec3 fold(float y, float top, float bottom, float strength) {
          float q = clamp((y - bottom) / max(top - bottom, .002), 0., 1.);
          float inside = smoothstep(-.004, .004, y - bottom) * smoothstep(-.004, .004, top - y);
          return (vec3(.10, .20, .86) * (.10 + .95 * exp(-q * 2.6)) * inside
            + vec3(.30, .44, 1.) * (exp(-abs(y - bottom) * 520.) * .95 + exp(-abs(y - top) * 420.) * .42)
            + vec3(.05, .10, .55) * exp(-abs(y - bottom) * 26.) * .38) * strength;
        }

        void main() {
          float x = at.x + pointer.x * .012, y = at.y - pointer.y * .012;
          float t = time * .16 + step * .35;

          // The sheet and its bright outer edge.
          float edge = 1.13 - .15 * x - .72 * pow(max(x, 0.), 3.3) + .02 * sin(x * 3. + t);
          float d = edge - y, below = max(d, 0.), in_ = smoothstep(-.003, .003, d);
          float lit = smoothstep(.1, .75, x) * smoothstep(1.12, .9, x) * .8 + .2;
          vec3 c = (vec3(.030, .058, .30) * exp(-below * 2.3) * in_ * .95
            + vec3(.10, .19, .85) * exp(-below * 17.) * in_ * .55
            + vec3(.42, .56, 1.) * exp(-abs(d) * 520.)
            + vec3(.05, .10, .5) * exp(-abs(d) * 24.) * .35) * lit;

          // The upper fold, then the lower one, each darkening what is under it.
          float m = .70 - .46 * x - .10 * x * x + .022 * sin(x * 4.6 - t * 1.3);
          float w = (.105 + .03 * sin(t + x * 5.)) * (1. - smoothstep(-.1, .62, x)) + .003;
          c *= 1. - .55 * smoothstep(m + .02, m - .12, y) * (1. - smoothstep(.35, .9, x));
          c += fold(y, m + w, m - w * .55, (1. - smoothstep(.16, .60, x)) * .85);
          m = .335 - .30 * x - .12 * x * x + .018 * sin(x * 5.2 + t * 1.1 + 1.);
          w = (.055 + .018 * sin(t * 1.2 + x * 6. + 2.)) * (1. - smoothstep(-.1, .6, x)) + .002;
          c *= 1. - .8 * smoothstep(m, m - .10, y) * (1. - smoothstep(.55, 1., x));
          c += fold(y, m + w, m - w, (1. - smoothstep(.2, .66, x)) * .8);

          // Fine grain keeps the dark blue from showing bands.
          c = pow(max(c * glow, 0.), vec3(1.12));
          gl_FragColor = vec4(max(c + (grain(gl_FragCoord.xy + fract(time)) - .5) / 170., 0.), 1.);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}

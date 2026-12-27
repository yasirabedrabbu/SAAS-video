export const uvVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const skyFragment = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uHorizon;
  uniform vec3 uSun;
  uniform float uSunPower;
  varying vec2 vUv;
  void main() {
    float h = smoothstep(0.38, 0.78, vUv.y);
    vec3 col = mix(uHorizon, uTop, h);
    float d = distance(vec2(vUv.x * 2.0, vUv.y), vec2(1.35, 0.52));
    col += uSun * exp(-d * 7.0) * uSunPower;
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const shaftFragment = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float edge = pow(sin(vUv.x * 3.14159), 3.0);
    float fall = smoothstep(0.0, 0.5, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
    float streak = 0.75 + 0.25 * sin(vUv.x * 31.0 + uTime * 0.6) * sin(vUv.x * 13.0 - uTime * 0.4);
    gl_FragColor = vec4(uColor, edge * fall * streak * uIntensity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const glowFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(max(0.0, 1.0 - d), 2.5) * uIntensity;
    gl_FragColor = vec4(uColor, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const dustVertex = /* glsl */ `
  uniform float uTime;
  attribute float aSeed;
  varying float vFade;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.21 + aSeed * 40.0) * 0.35;
    p.y = mod(p.y + uTime * (0.03 + aSeed * 0.05), 7.0);
    p.z += cos(uTime * 0.17 + aSeed * 23.0) * 0.35;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vFade = smoothstep(0.8, 3.0, -mv.z);
    gl_PointSize = (10.0 + aSeed * 26.0) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

export const dustFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = vec4(uColor, max(0.0, 1.0 - d) * 0.55 * vFade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
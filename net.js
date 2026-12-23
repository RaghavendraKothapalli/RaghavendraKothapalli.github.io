/* A fisherman's cast net: a disc of diamond mesh with a weighted rim. One geometry, posed entirely in the vertex shader. */
const castNet = (K = 44, M = 15) => {
  const a = [], m = [], s = []; let id = 0;
  const P = (k, j) => [((k + (j % 2) / 2) / K) * Math.PI * 2, j / M];
  const add = (p, q) => { const r = (Math.sin(++id * 91.7) * 43758.5) % 1; a.push(p[0], q[0]); m.push(p[1], q[1]); s.push(Math.abs(r), Math.abs(r)); };
  for (let j = 0; j < M; j++) for (let k = 0; k < K; k++) { const p = P(k, j); add(p, P(k + (j % 2 ? 1 : 0), j + 1)); add(p, P(k + (j % 2 ? 0 : -1), j + 1)); }
  for (let k = 0; k < K; k++) add(P(k, M), P(k + 1, M));
  const g = new THREE.BufferGeometry(), f = (n, v) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, 1));
  f('ang', a); f('rad', m); f('seed', s); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(a.length * 3), 3)); return g;
};
const netMaterial = (points) => new THREE.ShaderMaterial({
  transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  uniforms: { uC: { value: new THREE.Vector3() }, uH: { value: new THREE.Vector3() }, uR: { value: 100 }, uOpen: { value: 1 }, uTilt: { value: 1 }, uTurn: { value: 0 }, uT: { value: 0 }, uFlap: { value: 1 }, uBurst: { value: 0 }, uA: { value: 1 }, uPx: { value: 1 }, uLit: { value: new THREE.Vector2(.4, .8) } },
  vertexShader: `attribute float ang, rad, seed; uniform vec3 uC, uH; uniform float uR, uOpen, uTilt, uTurn, uT, uFlap, uBurst, uPx; varying float vA; varying vec2 vD;
    void main(){ float a = ang + uTurn + (1. - uOpen) * rad * 1.4; vec2 d = vec2(cos(a), sin(a)); float r = uR * rad;
      float w = sin(ang * 3. + uT * 2.1 + rad * 5.) * .06 + sin(ang * 7. - uT * 3.3 + rad * 9.) * .025;
      vec3 disc = uC + vec3(d.x * r * (1. + w * uFlap * rad), d.y * r * uTilt * (1. + w * uFlap * rad), uR * (.34 * (1. - rad * rad) - .1 * rad + w * 1.5 * uFlap * rad));
      float L = uR; vec3 hang = uH + vec3(d.x * (7. + L * .16 * rad) + sin(uT * 1.3 + rad * 4.) * 3. * rad, -L * .95 * rad + sin(ang * 5.) * L * .03 * rad, d.y * L * .16 * rad);
      vec3 p = mix(hang, disc, uOpen);
      vec3 fly = vec3(cos(seed * 40.), sin(seed * 57.), sin(seed * 91.) * 1.4) * (.35 + seed); p += fly * uR * 1.5 * uBurst + vec3(d * r * uBurst * .9, 0.); p.y -= uBurst * uBurst * uR * .45;
      vD = d; vA = (.35 + .65 * rad) * (1. - uBurst); vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = ${points ? '(rad > .99 ? 5.5 : 2.2)' : '1.'} * uPx * clamp(900. / -q.z, .4, 6.); }`,
  fragmentShader: `uniform float uA; uniform vec2 uLit; varying float vA; varying vec2 vD; void main(){ ${points ? 'float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; float k = pow(1. - r, 1.6) * 1.5;' : 'float k = 1.;'}
      float l = .45 + .75 * max(dot(vD, normalize(uLit)), 0.); gl_FragColor = vec4(vec3(.90, .95, 1.) * l * k * vA * uA, 1.); }`
});
/* a camera where 1 unit at z = 0 is 1 CSS pixel; x runs right, y runs up from the bottom-left corner */
const pixelCamera = (cam, w, h) => { const D = h / 2 / Math.tan(19 * Math.PI / 180); cam.fov = 38; cam.aspect = w / h; cam.near = 5; cam.far = D * 6; cam.position.set(w / 2, h / 2, D); cam.updateProjectionMatrix(); return D; };
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;

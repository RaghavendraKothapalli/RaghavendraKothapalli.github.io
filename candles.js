/* Trading candles as light 3D bodies. Everything moves in the vertex shader, driven by scroll: down the page they fall, up the page they rise. */
const CANDLE_GLSL = `attribute vec4 sd; attribute float part; varying vec3 vN; varying vec2 vU; varying float vUp, vL, vF;
  mat3 rx(float a){ float c=cos(a),s=sin(a); return mat3(1.,0.,0.,0.,c,s,0.,-s,c); } mat3 ry(float a){ float c=cos(a),s=sin(a); return mat3(c,0.,-s,0.,1.,0.,s,0.,c); } mat3 rz(float a){ float c=cos(a),s=sin(a); return mat3(c,s,0.,-s,c,0.,0.,0.,1.); }`;
const CANDLE_FRAG = `varying vec3 vN; varying vec2 vU; varying float vUp, vL, vF; uniform float uDim;
  void main(){ if(vF<0.)discard; vec3 n=normalize(vN); float l=.30+.55*max(dot(n,normalize(vec3(.5,.65,.6))),0.)+.25*pow(max(n.z,0.),3.); vec2 w=fwidth(vU)*1.25, e=smoothstep(vec2(0.),w,vU)*smoothstep(vec2(0.),w,1.-vU); float ed=1.-e.x*e.y;
    vec3 c=mix(vec3(.93,.30,.33),vec3(.16,.80,.55),vUp); vec3 o=c*l*.62+mix(c,vec3(1.),.45)*ed*.62; gl_FragColor=vec4(o*vL*uDim,1.); }`;
const candleGeo = (n, rnd = Math.random) => {
  const a = new THREE.BoxGeometry(1, 1, 1), g = new THREE.InstancedBufferGeometry(), P = [], N = [], U = [], T = [], I = [];
  for (let k = 0; k < 2; k++) { const b = P.length / 3; P.push(...a.attributes.position.array); N.push(...a.attributes.normal.array); U.push(...a.attributes.uv.array); for (let i = 0; i < 24; i++) T.push(k); for (const i of a.index.array) I.push(i + b); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('part', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(I);
  const s = new Float32Array(n * 4); for (let i = 0; i < n; i++) { s[i * 4] = (i + rnd()) / n; s[i * 4 + 1] = (i * .61803 + rnd() * .12) % 1; s[i * 4 + 2] = rnd(); s[i * 4 + 3] = rnd(); } g.setAttribute('sd', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n; return g;
};
/* a sky of candles. uS = scroll in px, uV = scroll speed, uFloor = height where they sink, uMir = draw the reflection */
const candleRain = (n, o = {}) => { const m = new THREE.Mesh(candleGeo(n), new THREE.ShaderMaterial({ uniforms: { uBox: { value: new THREE.Vector3(1, 1, 1) }, uS: { value: 0 }, uV: { value: 0 }, uShow: { value: 1 }, uSize: { value: 1 }, uFloor: { value: -9999 }, uMir: { value: 0 }, uDim: { value: 1 }, uX: { value: new THREE.Vector2(0, 1) }, ...o },
  vertexShader: CANDLE_GLSL + `uniform vec3 uBox; uniform float uS,uV,uShow,uSize,uFloor,uMir; uniform vec2 uX;
   void main(){ float z=mix(-820.,170.,sd.z), k=1.-z/uBox.z, span=uBox.y*1.5; float y=mod(sd.y*span-uS*(.42+sd.z*.75),span)-uBox.y*.25; vec3 c=vec3((mix(uX.x,uX.y,sd.x)-.5)*uBox.x*k+uBox.x*.5,(y-uBox.y*.5)*k+uBox.y*.5,z);
     float sc=uSize*(.65+.7*fract(sd.w*7.31))*smoothstep(sd.w*.75,sd.w*.75+.25,uShow), h=24.+62.*fract(sd.x*13.7); vec3 b=part<.5?vec3(15.,h,15.):vec3(2.4,h*1.75+abs(uV)*.05,2.4);
     float a=uS*.0022; mat3 R=rz((sd.w-.5)*.9+sin(a+sd.x*20.)*.28)*rx(sin(a*.8+sd.y*30.)*.5)*ry(sd.x*40.+a*(1.+sd.w)); vec3 q=c+R*(position*b*sc); vec3 nn=R*normal;
     vF=1.; if(uFloor>-9000.){ float fl=(uFloor-uBox.y*.5)*(1.-q.z/uBox.z)+uBox.y*.5; vF=q.y-fl; if(uMir>.5)q.y=2.*fl-q.y; }
     vN=nn; vU=uv; vUp=step(.45,fract(sd.w*3.7)); vL=mix(.34,1.,smoothstep(-820.,170.,z)); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`, fragmentShader: CANDLE_FRAG, extensions: { derivatives: true } })); m.frustumCulled = false; return m; };
/* shared pace: a scroll value that glides instead of jumping, and one quality level for every scene */
const PACE = { q: 1, y: scrollY, v: 0, last: 0, step(ms) { if (ms === this.last) return; const dt = Math.min((ms - this.last) / 1000, .08); this.last = ms; const k = 1 - Math.exp(-dt * 10), d = (scrollY - this.y) * k; this.y += d; if (Math.abs(scrollY - this.y) < .2) this.y = scrollY; this.v += ((dt ? d / dt : 0) - this.v) * (1 - Math.exp(-dt * 8)); } };
const TUNE = (resize) => { let t = 0, n = 0, bad = 0; return ms => { const g = ms - t; t = ms; if (g > 200) return; if (++n < 12) return; bad += ((g > 21 ? 1 : 0) - bad) * .06; if (n > 45 && bad > .5 && PACE.q > .5) { PACE.q = Math.max(.5, PACE.q * .78); n = 0; bad = 0; resize(); } }; };

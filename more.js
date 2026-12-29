/* Two sections: a clothesline that moves with the wind you choose, and two small algorithms you can poke. */
{
const $=i=>document.getElementById(i), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- clothesline ---------- */
{
  const cv=$('wash'), I=['lw','lu','lh','lt'].map($);
  const A={wind:14,sun:560,rh:52,t:31,rain:false};
  /* the same estimate the app uses: moving dry air plus sunshine, on a shirt holding 0.7 mm of water */
  const hours=a=>{ const vpd=.6108*Math.exp(17.27*a.t/(a.t+237.3))*(1-a.rh/100), u=a.wind/3.6*.75, air=2*.26*(1+.54*u)*vpd*10/24, sun=.5*a.sun*3600/2.45e6, r=.35*(air+sun); return r>0?.7/r:99; };
  const say=()=>{ const h=hours(A), m=Math.round(h*60/5)*5, v=A.rain?['Bring it in','It’s raining.']:h>12?['Not today','More than 12 hours in this air. Dry it indoors.']:[m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''),A.wind>=36?'Quick, but use good pegs.':h<2?'Hang everything you own.':h<5?'A normal day on the line.':'Start early.'];
    $('dry').textContent=v[0]; $('drysay').textContent=v[1]; const V=[A.wind,A.sun,A.rh,A.t], U=[' km/h',' W/m²','%','°C']; I.forEach((e,i)=>{ e.value=V[i]; e.previousElementSibling.textContent=Math.round(V[i])+U[i]; }); };
  I.forEach((e,i)=>e.addEventListener('input',()=>{ A[['wind','sun','rh','t'][i]]=+e.value; A.rain=false; mark(null); $('src').textContent=NOTE; say(); wake(); }));
  const NOTE='An estimate from air dryness, wind and sunshine. It hasn’t been timed against real clothes yet.', mark=b=>$('skies').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  let live=null; const now=async b=>{ mark(b); $('src').textContent='Asking for Kovvur’s weather…';
    try{ if(!live){ const c=new AbortController(), k=setTimeout(()=>c.abort(),9000), r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=17.0162&longitude=81.7293&timezone=auto&current=temperature_2m,relative_humidity_2m,wind_speed_10m,shortwave_radiation,precipitation',{signal:c.signal}); clearTimeout(k); if(!r.ok)throw 0; live=(await r.json()).current; }
      if(b.getAttribute('aria-pressed')!=='true')return; Object.assign(A,{wind:live.wind_speed_10m,sun:live.shortwave_radiation,rh:live.relative_humidity_2m,t:live.temperature_2m,rain:live.precipitation>=.2}); $('src').innerHTML='Kovvur at '+live.time.slice(11)+' IST, from <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>. The drying time assumes this weather holds.'; say(); wake(); }
    catch(e){ live=null; if(b.getAttribute('aria-pressed')==='true'){ mark(null); $('src').textContent='Couldn’t reach the weather service. Move the sliders instead.'; } } };
  $('skies').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; if(b.dataset.now!==undefined)return now(b); const [w,s,h,t,r]=b.dataset.v.split(',').map(Number); Object.assign(A,{wind:w,sun:s,rh:h,t,rain:!!r}); mark(b); $('src').textContent=NOTE; say(); wake(); });

  /* washing painted in silver, one 512 px tile each */
  const KIT=[{id:'towel',w:.56,h:1.06,light:1.1},{id:'saree',w:1.06,h:1.7,light:1},{id:'shirt',w:.92,h:.98,light:.85},{id:'kurti',w:.86,h:1.24,light:1},{id:'lungi',w:.92,h:1.16,light:.9},{id:'towel',w:.5,h:.9,light:1.15}], TILE={saree:0,shirt:1,towel:2,kurti:3,lungi:4};
  const paint=()=>{ const C=512, e=document.createElement('canvas'); e.width=1536; e.height=1024; const x=e.getContext('2d'), shape=(p,f)=>{ x.beginPath(); p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q)); x.closePath(); x.fillStyle=f; x.fill(); }, dot=(a,b,r)=>{ x.beginPath(); x.arc(a,b,r,0,7); x.fill(); };
    const check=(w,h)=>{ x.fillStyle='#17181b'; x.fillRect(0,0,w,h); x.fillStyle='rgba(255,255,255,.34)'; for(let i=18;i<w;i+=86)x.fillRect(i,0,34,h); for(let i=18;i<h;i+=86)x.fillRect(0,i,w,34); x.fillStyle='rgba(255,255,255,.8)'; for(let i=78;i<w;i+=86)x.fillRect(i,0,4,h); for(let i=78;i<h;i+=86)x.fillRect(0,i,w,4); };
    const D={ saree(w,h){ x.fillStyle='#c9cbcf'; x.fillRect(0,0,w,h); x.fillStyle='#1c1d21'; x.fillRect(0,0,56,h); x.fillRect(w-56,0,56,h); x.fillRect(0,h-126,w,126); x.fillStyle='#f4f5f7'; for(const b of [9,45,w-13,w-49])x.fillRect(b,0,4,h); for(let i=0;i<h-126;i+=22)for(const b of [29,w-29]){ x.beginPath(); x.moveTo(b,i); x.lineTo(b+9,i+11); x.lineTo(b,i+22); x.lineTo(b-9,i+11); x.fill(); } for(let k=0;k<4;k++)x.fillRect(0,h-116+k*30,w,k%2?3:8); x.fillStyle='#4a4d54'; for(let r=0;r<14;r++)for(let q=0;q<8;q++)dot(88+q*48+(r%2)*24,20+r*28,5); },
      shirt(w,h){ x.save(); x.beginPath(); [[150,0],[205,30],[307,30],[362,0],[500,70],[512,330],[424,336],[404,180],[408,h],[104,h],[108,180],[88,336],[0,330],[12,70]].forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q)); x.closePath(); x.clip(); check(w,h); x.fillStyle='rgba(10,10,12,.55)'; x.fillRect(246,20,20,h); x.fillStyle='#eceef1'; for(let i=70;i<h;i+=78)dot(256,i,6); x.strokeStyle='#0b0b0d'; x.lineWidth=5; x.strokeRect(304,170,74,84); x.fillStyle='#0f1012'; x.fillRect(0,306,110,40); x.fillRect(402,306,110,40); x.restore(); shape([[150,0],[205,30],[256,76],[307,30],[362,0],[326,100],[256,60],[186,100]],'#2b2d31'); x.strokeStyle='#8d9095'; x.lineWidth=2; x.stroke(); },
      towel(w,h){ x.fillStyle='#eceef0'; x.fillRect(0,0,w,h); x.fillStyle='#3a3c42'; x.globalAlpha=.85; for(let i=14;i<w;i+=42)x.fillRect(i,0,10,h); x.globalAlpha=.5; for(let i=14;i<h;i+=42)x.fillRect(0,i,w,10); x.globalAlpha=1; x.fillRect(0,h-64,w,26); x.fillRect(0,34,w,26); for(let i=4;i<w;i+=16)x.clearRect(i,h-14,8,14); },
      kurti(w,h){ x.save(); x.beginPath(); [[150,0],[215,26],[297,26],[362,0],[512,60],[506,190],[412,200],[398,210],[450,h],[62,h],[114,210],[100,200],[6,190],[0,60]].forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q)); x.closePath(); x.clip(); x.fillStyle='#55585f'; x.fillRect(0,0,w,h); x.fillStyle='#f0f1f3'; x.fillRect(0,h-36,w,10); x.fillRect(0,h-17,w,4); for(let r=0;r<11;r++)for(let q=0;q<12;q++)dot(20+q*44+(r%2)*22,150+r*32,3.4); x.beginPath(); x.ellipse(256,30,52,92,0,0,Math.PI); x.fill(); x.fillStyle='#55585f'; x.beginPath(); x.ellipse(256,22,40,78,0,0,Math.PI); x.fill(); x.restore(); },
      lungi(w,h){ x.fillStyle='#8b8e95'; x.fillRect(0,0,w,h); const b=(f,s,o,k)=>{ x.globalAlpha=k; x.fillStyle=f; for(let i=o;i<w;i+=128)x.fillRect(i,0,s,h); for(let i=o;i<h;i+=128)x.fillRect(0,i,w,s); }; b('#141518',42,18,.62); b('#fff',6,76,.8); b('#fff',6,102,.8); x.globalAlpha=1; } };
    for(const k in TILE){ const i=TILE[k]; x.save(); x.translate((i%3)*C,Math.floor(i/3)*C); x.beginPath(); x.rect(2,2,C-4,C-4); x.clip(); D[k](C,C); x.globalCompositeOperation='source-atop'; x.globalAlpha=.05; x.fillStyle='#000'; for(let q=0;q<C;q+=4){ x.fillRect(q,0,1,C); x.fillRect(0,q,C,1); } x.restore(); } return e; };
  /* cloth from the app itself: points, links, and wind that pushes along each point's facing */
  const COLS=13, ROWS=15;
  class Cloth {
    constructor(g) {
      this.g = g; const n = COLS * ROWS; this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.nrm = new Float32Array(n * 3); this.links = [];
      const dx = g.w / (COLS - 1), dy = g.h / (ROWS - 1);
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const k = (j * COLS + i) * 3; this.p[k] = i * dx - g.w / 2; this.p[k + 1] = j * dy; this.p[k + 2] = Math.sin(i * 1.4 + g.w * 9) * .035; }
      this.o.set(this.p);
      const add = (a, b, r) => this.links.push([a * 3, b * 3, r]);
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const k = j * COLS + i; if (i < COLS - 1) add(k, k + 1, dx); if (j < ROWS - 1) add(k, k + COLS, dy); if (i < COLS - 1 && j < ROWS - 1) { add(k, k + COLS + 1, Math.hypot(dx, dy)); add(k + 1, k + COLS, Math.hypot(dx, dy)); } if (i < COLS - 2 && j % 2) add(k, k + 2, dx * 2); }
      this.pins = [0, 6, 12]; this.normals();
    }
    step(dt, wx, wz, t, seed, wet) {
      const { p, o, nrm } = this, n = COLS * ROWS, dt2 = dt * dt, drag = 1 - dt * (1.1 + wet), light = this.g.light * (1 - wet * .55);
      for (let k = COLS; k < n; k++) {
        const i = k * 3, x = p[i], y = p[i + 1], z = p[i + 2], ph = x * 2.3 + y * 1.7 + seed;
        const gust = .62 + .38 * Math.sin(t * 1.25 + seed * .7 + x) + .34 * Math.sin(t * 2.9 - ph) + .2 * Math.sin(t * 6.1 + ph * 1.9), ax = wx * gust, az = wz * (gust + .3 * Math.sin(t * 4.3 + ph * 2.2)), ay = Math.sin(t * 3.1 + ph) * .13 * Math.abs(wz);
        const vx = (x - o[i]) * drag, vy = (y - o[i + 1]) * drag, vz = (z - o[i + 2]) * drag, f = nrm[i] * ax + nrm[i + 1] * ay + nrm[i + 2] * az, q = 1.5 * light;
        o[i] = x; o[i + 1] = y; o[i + 2] = z;
        p[i] = x + vx + (nrm[i] * f * q + ax * .34 * light) * dt2; p[i + 1] = y + vy + (9.8 + nrm[i + 1] * f * q - Math.abs(wx) * .10 * light) * dt2; p[i + 2] = z + vz + (nrm[i + 2] * f * q + az * .12) * dt2;
      }
    }
    solve(line, sway) {
      const { p, g } = this;
      for (let it = 0; it < 5; it++) {
        for (const [a, b, r] of this.links) { const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = (d - r) / d * .5; p[a] += dx * f; p[a + 1] += dy * f; p[a + 2] += dz * f; p[b] -= dx * f; p[b + 1] -= dy * f; p[b + 2] -= dz * f; }
        for (const i of this.pins) { const x = (i / (COLS - 1) - .5) * g.w * .97, k = i * 3; p[k] = x; p[k + 1] = line(x); p[k + 2] = sway; }
      }
    }
    normals() {
      const { p, nrm } = this;
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
        const l = (j * COLS + Math.max(0, i - 1)) * 3, r = (j * COLS + Math.min(COLS - 1, i + 1)) * 3, u = (Math.max(0, j - 1) * COLS + i) * 3, d = (Math.min(ROWS - 1, j + 1) * COLS + i) * 3;
        const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2];
        const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, m = Math.hypot(x, y, z) || 1, k = (j * COLS + i) * 3; nrm[k] = x / m; nrm[k + 1] = y / m; nrm[k + 2] = z / m;
      }
    }
  }


  const VS=`attribute vec3 p;attribute vec3 n;attribute vec2 uv;varying vec3 N;varying vec2 U;uniform vec2 view,at;void main(){N=n;U=uv;gl_Position=vec4((at.x+p.x)/view.x*2.-1.,1.-(at.y+p.y)/view.y*2.,0.,1.);}`;
  const FS=`precision mediump float;varying vec3 N;varying vec2 U;uniform sampler2D s;uniform float sun,wet;void main(){vec4 t=texture2D(s,U);if(t.a<.02)discard;vec3 n=normalize(N),b=t.rgb/t.a;b=mix(b,b*(.5+.3*b),wet);float d=dot(n,normalize(vec3(-.55,-.5,.62))),f=pow(abs(n.z),1.5);
    float l=.13+.36*f+(max(d,0.)*.9+max(-d,0.)*.3)*mix(.30,.85,sun);vec3 c=b*l+pow(max(d,0.),14.)*.10*sun;gl_FragColor=vec4(min(c,1.)*vec3(.985,.992,1.)*t.a,t.a);}`;
  const gl=cv.getContext('webgl',{alpha:true,antialias:true}), top=$('rope'), g=top.getContext('2d'); let ok=false,Q={},I2,nI=0,L=[],pick=[],W=0,H=0,m=1,T=0,on=false,raf=0,last=0,push=0,wetness=0,mx=-99,my=-99,vx=0,vy=0; const drops=Array.from({length:260},()=>[Math.random(),Math.random(),.5+Math.random()*.5]);
  const init=()=>{ const sh=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); return o; }, P=gl.createProgram(); gl.attachShader(P,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(P); if(!gl.getProgramParameter(P,gl.LINK_STATUS))return false; gl.useProgram(P); for(const k of ['view','at','sun','wet'])Q[k]=gl.getUniformLocation(P,k); for(const k of ['p','n','uv']){ Q['a'+k]=gl.getAttribLocation(P,k); gl.enableVertexAttribArray(Q['a'+k]); }
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paint()); for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    const x=[]; for(let j=0;j<ROWS-1;j++)for(let i=0;i<COLS-1;i++){ const k=j*COLS+i; x.push(k,k+1,k+COLS,k+1,k+COLS+1,k+COLS); } nI=x.length; I2=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,I2); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(x),gl.STATIC_DRAW); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    L=(L.length?L:KIT.map(k=>new Cloth(k))); for(const c of L){ const t=TILE[c.g.id], uv=new Float32Array(COLS*ROWS*2), e=.006; for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){ const k=(j*COLS+i)*2; uv[k]=(t%3+e+(1-2*e)*i/(COLS-1))/3; uv[k+1]=(Math.floor(t/3)+e+(1-2*e)*j/(ROWS-1))/2; } const buf=d=>{ const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW); return b; }; c.ub=buf(uv); c.pb=buf(c.p); c.nb=buf(c.nrm); } return true; };
  const TOP=.16, line=x=>{ const u=Math.min(1,Math.max(0,x*m/W)); return TOP+.26*4*u*(1-u)*Math.min(1,W/900)+.02*Math.sin(T*1.7+x*2)*push; };
  const make=()=>{ W=cv.clientWidth; H=cv.clientHeight; if(!W||!H)return; const d=Math.min(devicePixelRatio||1,2); cv.width=top.width=Math.round(W*d); cv.height=top.height=Math.round(H*d); g.setTransform(d,0,0,d,0,0); m=Math.min(H/2.35,W/2.55); const span=W/m-.24; let used=0; pick=[]; for(const i of [1,2,4,3,0,5]){ const c=L[i]; if(used+c.g.w+.16<=span){ pick.push(c); used+=c.g.w; } } pick.sort((a,b)=>L.indexOf(a)-L.indexOf(b)); const gap=(span-used)/(pick.length+1); let x=.12+gap; for(const c of pick){ c.x=x+c.g.w/2; x+=c.g.w+gap; } };
  const sim=dt=>{ T+=dt; const v=A.wind/3.6; push=Math.min(1.6,v/9); wetness+=((A.rain?1:0)-wetness)*(1-Math.exp(-dt*1.6)); const k=Math.min(v,17)*1.12; for(const c of pick){ c.step(dt,k*.62,k*.72,T,c.x*5,wetness); if(mx>-90)for(let i=COLS;i<COLS*ROWS;i++){ const q=i*3,dx=c.x+c.p[q]-mx,dy=c.p[q+1]-my,e=dx*dx+dy*dy; if(e<.12){ const f=1-e/.12; c.p[q]+=vx*f*.12; c.p[q+1]+=vy*f*.12; c.p[q+2]-=f*.012; } } c.solve(x=>line(c.x+x),Math.sin(T*1.1)*.03*push); c.normals(); } vx*=.8;vy*=.8; };
  const draw=()=>{ if(!W)return; gl.viewport(0,0,cv.width,cv.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(Q.view,W/m,H/m); gl.uniform1f(Q.sun,Math.min(1,A.sun/800)); gl.uniform1f(Q.wet,wetness); for(const c of pick){ gl.uniform2f(Q.at,c.x,0); for(const [a,b,d,n] of [['ap',c.pb,c.p,3],['an',c.nb,c.nrm,3],['auv',c.ub,null,2]]){ gl.bindBuffer(gl.ARRAY_BUFFER,b); if(d)gl.bufferSubData(gl.ARRAY_BUFFER,0,d); gl.vertexAttribPointer(Q[a],n,gl.FLOAT,false,0,0); } gl.drawElements(gl.TRIANGLES,nI,gl.UNSIGNED_SHORT,0); }
    g.clearRect(0,0,W,H); g.strokeStyle='#a4a7ad'; g.lineWidth=1.8; g.beginPath(); for(let i=0;i<=48;i++){ const x=W*i/48,y=line(x/m)*m; i?g.lineTo(x,y):g.moveTo(x,y); } g.stroke(); g.fillStyle='#fff'; for(const c of pick)for(const i of c.pins){ const x=(c.x+c.p[i*3])*m,y=c.p[i*3+1]*m; g.beginPath(); g.roundRect(x-2.6,y-8,5.2,19,1.5); g.fill(); }
    if(wetness>.03){ g.strokeStyle=`rgba(225,235,250,${.5*wetness})`; g.lineWidth=1; g.beginPath(); const s=A.wind*.012; for(const d of drops){ const y=((d[1]+T*1.7*d[2])%1)*(H+40)-20, x=((d[0]+y*s/W)%1)*W, l=26*d[2]; g.moveTo(x,y); g.lineTo(x+s*l,y+l); } g.stroke(); } };
  const loop=ms=>{ raf=0; if(!on||!ok||document.hidden)return; const dt=Math.min(.04,(ms-last)/1000||.016); last=ms; sim(dt/2); sim(dt/2); draw(); raf=requestAnimationFrame(loop); }, settle=()=>{ if(!ok)return; for(let i=0;i<200;i++)sim(1/60); draw(); }, wake=()=>{ if(calm)settle(); else if(on&&ok&&!raf){ last=performance.now(); raf=requestAnimationFrame(loop); } };
  if(gl){ ok=init(); cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); ok=false; }); cv.addEventListener('webglcontextrestored',()=>{ ok=init(); make(); wake(); }); }
  if(!ok)cv.parentNode.hidden=true; else { const ro=new ResizeObserver(()=>{ if(cv.clientWidth===W&&cv.clientHeight===H)return; make(); settle(); }); ro.observe(cv); }
  let asked=false; const io=new IntersectionObserver(e=>{ on=e[0].isIntersecting; if(on&&!asked){ asked=true; now($('skies').querySelector('[data-now]')); } if(!calm)wake(); }); io.observe($('clothesline'));
  document.addEventListener('visibilitychange',()=>{ if(!calm)wake(); });
  const pad=cv.parentNode; pad.addEventListener('pointermove',e=>{ const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/m,y=(e.clientY-r.top)/m, c=v=>Math.max(-.25,Math.min(.25,v)); if(mx>-90){ vx=c(x-mx); vy=c(y-my); } mx=x;my=y; }); pad.addEventListener('pointerleave',()=>mx=my=-99); say(); window.WASH={hours,A,sim};
}

/* ---------- pattern matcher ---------- */
{
  const esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  const run=()=>{ const s=[...$('rs').value], p=[...$('rp').value], m=s.length, n=p.length, D=Array.from({length:m+1},()=>Array(n+1).fill(false)), bad=p[0]==='*'; D[0][0]=true;
    for(let j=2;j<=n;j++)if(p[j-1]==='*')D[0][j]=D[0][j-2];
    if(!bad)for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){ if(p[j-1]==='*'){ D[i][j]=D[i][j-2]; if(p[j-2]==='.'||p[j-2]===s[i-1])D[i][j]=D[i][j]||D[i-1][j]; } else if(p[j-1]==='.'||p[j-1]===s[i-1])D[i][j]=D[i-1][j-1]; }
    $('rg').style.gridTemplateColumns=`repeat(${n+2},minmax(0,1fr))`; $('rg').style.maxWidth=(n+2)*58+'px';
    $('rg').innerHTML='<b></b><b></b>'+p.map(c=>`<b>${esc(c)}</b>`).join('')+D.map((r,i)=>`<b>${i?esc(s[i-1]):''}</b>`+r.map((v,j)=>`<i class="${v?'y':''}${i===m&&j===n?' end':''}" style="--d:${i+j}"></i>`).join('')).join('');
    const ok=!bad&&D[m][n]; $('rv').textContent=bad?'Can’t start with *':ok?'Match':'No match'; $('rt').textContent=bad?'There is nothing before the star to repeat.':`${(m+1)*(n+1)} yes-or-no answers. The outlined corner is the result.`; };
  $('rs').addEventListener('input',run); $('rp').addEventListener('input',run); $('rtry').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; [$('rs').value,$('rp').value]=b.dataset.r.split('|'); run(); }); run();
}
/* ---------- string squeezer ---------- */
{
  const run=()=>{ const s=[...$('cs').value], R=[]; s.forEach(c=>{ const l=R[R.length-1]; l&&l[0]===c?l[1]++:R.push([c,1]); }); $('cb').replaceChildren(...R.flatMap(([c,n],k)=>Array.from({length:n},()=>{ const e=document.createElement('i'); e.textContent=c===' '?'␣':c; e.className='c'+k%4; return e; }))); const o=R.map(([c,n])=>c+(n>1?n:'')).join(''); $('co').textContent=o||'Type something'; $('ct').textContent=s.length?`${s.length} character${s.length>1?'s':''} in, ${[...o].length} out.`:''; };
  $('cs').addEventListener('input',run); run();
}
}

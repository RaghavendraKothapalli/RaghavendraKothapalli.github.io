/* The sky behind the page: candles that fall and rise with the scroll, then land as one real week of Bitcoin. */
{
const box=document.getElementById('sky'), week=document.getElementById('week'), say=document.getElementById('say'), work=document.getElementById('work'), first=document.getElementById('w0'), lastP=document.getElementById('w1');
const clamp=(v,a=0,b=1)=>Math.min(Math.max(v,a),b), ss=(a,b,v)=>{ v=clamp((v-a)/(b-a)); return v*v*(3-2*v); };
window.SKY={ok:false};
const boot=()=>{
  let R; try{ R=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'}); }catch(e){ return; }
  R.outputEncoding=THREE.LinearEncoding; R.setClearColor(0,0); box.append(R.domElement);
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(), rain=candleRain(innerWidth<820?16:40); scene.add(rain);
  const raw=BTC.map(b=>[b.o,b.h,b.l,b.c]); let W=1,H=1,D=1000,small=false,chart=null,ema=null,n=0,T={};
  const U={uP:{value:0},uC:{value:new THREE.Vector3()},uYaw:{value:0},uRise:{value:600},uDim:{value:1},uW:{value:10},uSpan:{value:900},uT:{value:0}};
  const mat=new THREE.ShaderMaterial({uniforms:U,extensions:{derivatives:true},vertexShader:CANDLE_GLSL+`attribute vec4 oh; uniform float uP,uYaw,uRise,uW,uSpan; uniform vec3 uC;
    void main(){ vF=1.; float i=oh.x, g=uP*1.46-i*.60-sd.w*.22, d=clamp(g/.60,0.,1.), f=1.-d*d, near=smoothstep(.86,1.,d); vec3 b=part<.5?vec3(uW,max(oh.z,2.),uW):vec3(max(1.4,uW*.14),oh.w,max(1.4,uW*.14)); float mid=part<.5?oh.y:sd.y;
      float land=sin(clamp((g-.60)/.12,0.,1.)*3.1416)*(1.-smoothstep(.9,1.,uP)); mat3 R=rz(f*(sd.w-.5)*5.)*rx(f*(sd.z-.5)*7.)*ry(f*sd.w*6.); vec3 off=vec3(f*(sd.z-.5)*uSpan*.35,f*uRise*(1.1+sd.w*.7),f*(sd.w-.35)*420.); float big=1.+f*1.4; vec3 q=vec3((i-.5)*uSpan,mix(oh.y,mid,1.),0.)+off+R*(position*b*big); q.y+=land*7.;
      mat3 Y=ry(uYaw); q=Y*q+uC; vN=Y*R*normal; vU=uv; vUp=step(.5,sd.x); vL=.62+.3*near+land*.9; gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`,fragmentShader:CANDLE_FRAG});
  const build=()=>{ const per=small?8:4, c=[]; for(let i=0;i<raw.length;i+=per){ const s=raw.slice(i,i+per); c.push([s[0][0],Math.max(...s.map(x=>x[1])),Math.min(...s.map(x=>x[2])),s[s.length-1][3]]); }
    n=c.length; const hi=Math.max(...c.map(x=>x[1])), lo=Math.min(...c.map(x=>x[2])), hh=H*(small?.34:.46), Y=v=>((v-lo)/(hi-lo)-.5)*hh, g=candleGeo(n), sd=g.attributes.sd.array, oh=new Float32Array(n*4); let e=c[0][0]; const pts=[]; U.uSpan.value=W*(small?.84:.80); U.uW.value=U.uSpan.value/n*.62;
    c.forEach((x,i)=>{ const u=i/(n-1); sd[i*4]=x[3]>=x[0]?1:0; sd[i*4+1]=(Y(x[1])+Y(x[2]))/2; oh.set([u,(Y(x[0])+Y(x[3]))/2,Math.abs(Y(x[0])-Y(x[3])),Y(x[1])-Y(x[2])],i*4); e+=(x[3]-e)*.16; pts.push((u-.5)*U.uSpan.value,Y(e),U.uW.value*.5+7); });
    g.setAttribute('oh',new THREE.InstancedBufferAttribute(oh,4)); if(chart){ scene.remove(chart,ema); chart.geometry.dispose(); ema.geometry.dispose(); } chart=new THREE.Mesh(g,mat); chart.frustumCulled=false; ema=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pts,3)),new THREE.LineBasicMaterial({color:'#eaf2ff',transparent:true,depthTest:false})); ema.frustumCulled=false; scene.add(chart,ema);
    U.uC.value.set(W/2,H*(small?.40:.36),0); const at=(el,v,x)=>{ el.textContent='$'+Math.round(v).toLocaleString('en-US'); el.style.left=x+'px'; el.style.top=(H-U.uC.value.y-Y(v))+'px'; }; at(first,c[0][0],W/2-U.uSpan.value/2); at(lastP,c[n-1][3],W/2+U.uSpan.value/2); };
  const size=()=>{ const w=box.clientWidth,h=box.clientHeight; if(!w||!h)return; const re=w!==W||Math.abs(h-H)>90; if(re){ W=w; H=h; small=W<820; } R.setPixelRatio(Math.min(devicePixelRatio||1,1.5)*Math.max(PACE.q,.7)); R.setSize(w,h); H=h; D=pixelCamera(cam,W,H); T={say:say.offsetTop,wt:week.offsetTop,wh:week.offsetHeight,wk:work.offsetTop,wb:work.offsetTop+work.offsetHeight}; if(re||!chart)build(); };
  const covered=y=>y+H<=T.say||(y>=T.wk&&y+H<=T.wb);
  const draw=()=>{ const y=(CALM||window.STILL)?scrollY:PACE.y, p=clamp((y-T.wt+H*.35)/(T.wh-H*.65)), on=y+H>T.wt&&scrollY<T.wt+T.wh; const u=rain.material.uniforms; u.uBox.value.set(W,H,D); u.uS.value=y; u.uV.value=clamp(PACE.v,-2600,2600); u.uSize.value=small?.62:.95; u.uShow.value=on?1-ss(.30,.72,p)*.9:1; const inW=ss(T.wt+T.wh-H*.6,T.wt+T.wh+H*.3,y); u.uDim.value=.62-.30*inW;
    chart.visible=ema.visible=on; if(on){ U.uP.value=clamp(p/.80); U.uRise.value=H*1.15; U.uYaw.value=-.62*(1-ss(.12,.86,p)); U.uC.value.y=H*(small?.40:.36)+Math.max(0,scrollY-(T.wt+T.wh-H)); ema.position.copy(U.uC.value); ema.rotation.y=U.uYaw.value; const l=ss(.80,.95,p); ema.geometry.setDrawRange(0,Math.ceil(l*n)); ema.visible=l>.01; first.style.opacity=lastP.style.opacity=ss(.84,.93,p); }
    R.render(scene,cam); };
  let raf=0; const tune=TUNE(()=>size()); const tick=ms=>{ raf=0; if(window.STILL||document.hidden)return; PACE.step(ms); const c=covered(scrollY); if(!c){ draw(); tune(ms); } if(!c&&(Math.abs(scrollY-PACE.y)>.3||Math.abs(PACE.v)>2))raf=requestAnimationFrame(tick); }, wake=()=>{ if(!raf)raf=requestAnimationFrame(tick); };
  addEventListener('scroll',()=>CALM?draw():wake(),{passive:true}); new ResizeObserver(()=>{ size(); draw(); }).observe(box); new ResizeObserver(()=>{ size(); wake(); }).observe(document.body); size(); draw(); window.SKY={ok:true,frame(){ size(); draw(); }};
};
if(window.THREE)boot(); else box.remove();
}

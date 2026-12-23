/* The net-thrower: an original figure, a night fisherman drawn as a signed distance field so his body stays one smooth black shape.
   Scroll winds him up, he throws, and the net opens until it swallows the screen. */
{
const sec=document.getElementById('work'), stage=document.getElementById('river'), box=document.getElementById('man'), title=document.getElementById('sel'), cards=[...document.querySelectorAll('.catch a')];
const clamp=(v,a=0,b=1)=>Math.min(Math.max(v,a),b), ss=(a,b,v)=>{ v=clamp((v-a)/(b-a)); return v*v*(3-2*v); }, mix=(a,b,t)=>a+(b-a)*t;
/* head neck chest pelvis | shoulder elbow hand (far, near) | hip knee foot (far, near) */
const POSE={
 hold:[.035,.925,.015,.80,0,.70,-.02,.50, -.085,.775,-.165,.625,-.05,.515, .10,.765,.175,.60,.075,.495, -.055,.48,-.125,.265,-.17,.025, .05,.48,.12,.275,.155,.025],
 wind:[-.085,.855,-.08,.735,-.075,.635,-.015,.44, -.175,.695,-.30,.595,-.40,.485, .02,.715,-.115,.585,-.30,.50, -.05,.43,-.155,.235,-.185,.025, .05,.43,.15,.25,.165,.025],
 fling:[.135,.935,.09,.815,.06,.715,.005,.51, .005,.80,.145,.90,.285,.985, .15,.775,.29,.835,.425,.915, -.04,.49,-.135,.275,-.225,.03, .055,.49,.155,.29,.17,.025],
 rest:[.10,.90,.065,.785,.045,.685,0,.485, -.025,.76,.085,.665,.215,.655, .125,.745,.255,.69,.385,.72, -.045,.465,-.14,.26,-.20,.025, .055,.465,.155,.275,.17,.025]};
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
let W=1,H=1,u=0,small=false;
let top0=0,len=1,oldU=-1; const read=()=>{ u=clamp(((window.THREE&&!CALM&&!window.STILL?PACE.y:scrollY)-top0)/len); };
const dom=()=>{ if(Math.abs(u-oldU)<1e-5)return; oldU=u; const g=ss(.52,.70,u); title.style.opacity=1-ss(.56,.68,u); title.style.transform=`scale(${1+g*.7})`; cards.forEach((c,i)=>{ const p=ss(.64+i*.035,.86+i*.035,u), e=1-Math.pow(1-p,2), dx=(cards.length-1)/2-i; c.style.opacity=ss(.02,.25,p); c.style.pointerEvents=p>.8?'':'none'; c.style.transform=small?`translate3d(0,${(1-e)*(dx*-1)*-120+(1-e)*40}px,0) scale(${mix(.12,1,e)}) rotate(${(1-e)*(i%2?40:-50)}deg)`:`translate3d(${(1-e)*dx*105}%,${(1-e)*30}px,0) scale(${mix(.1,1,e)}) rotate(${(1-e)*(i-1)*55}deg)`; }); };
const measure=()=>{ W=stage.clientWidth; H=stage.clientHeight; small=W<820; top0=sec.offsetTop; len=sec.offsetHeight-H; oldU=-1; };
measure(); read(); dom(); window.MAN={ok:false};
const boot=()=>{
  let R; try{ R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'}); }catch(e){ return; }
  R.outputEncoding=THREE.LinearEncoding; R.autoClear=false; box.append(R.domElement);
  const J=Array.from({length:16},()=>new THREE.Vector2()), S={uJ:{value:J},uO:{value:new THREE.Vector2()},uS:{value:300},uT:{value:0},uFl:{value:0},uDim:{value:1},uPr:{value:1},uH:{value:1},uAir:{value:null},uRes:{value:new THREE.Vector2(1,1)}};
  const flat=new THREE.Scene(), fc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  flat.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:S,extensions:{derivatives:true},depthTest:false,vertexShader:`uniform vec4 uBx;uniform vec2 uRes;void main(){gl_Position=vec4(mix(uBx.xy,uBx.zw,position.xy*.5+.5)/uRes*2.-1.,0.,1.);}`,
   fragmentShader:`precision highp float;uniform vec2 uJ[16],uO;uniform float uS,uT,uFl,uDim,uPr;
   float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
   float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
   float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.07+vec2(7.1,3.7);a*=.5;}return s;}
   float cap(vec2 p,vec2 a,vec2 b,float r,float q){vec2 e=p-a,d=b-a;float t=clamp(dot(e,d)/dot(d,d),0.,1.);return length(e-d*t)-mix(r,q,t);}
   float mn(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
   float man(vec2 p){
     if(p.x<-.74||p.x>.60||p.y<-.03||p.y>1.12)return .2;
     float d=cap(p,uJ[2],uJ[3],.078,.060);d=mn(d,cap(p,uJ[4],uJ[7],.040,.040),.05);
     d=mn(d,cap(p,uJ[1],uJ[2],.030,.050),.03);
     vec2 up=normalize(uJ[0]-uJ[1]),rt=vec2(up.y,-up.x);vec2 h=uJ[0];float hd=length((p-h)*vec2(1.10,1.))-.056;hd=mn(hd,length(p-h-rt*.017+up*.030)-.036,.02);d=mn(d,cap(p,uJ[1],h,.027,.030),.02);d=mn(d,hd,.014);
     float wr=cap(p,h+up*.026-rt*.030,h+up*.036+rt*.030,.040,.034);wr=min(wr,length(p-h-up*.056+rt*.012)-.032);d=min(d,wr);
     float w1=sin(uT*3.1)*.018,w2=sin(uT*3.1-1.3)*.03;vec2 k0=h+up*.022-rt*.062;vec2 wd=vec2(-1.,-.18+uFl*.35);
     d=min(d,cap(p,k0,k0+wd*.075+vec2(0.,w1),.015,.011));d=min(d,cap(p,k0+wd*.075+vec2(0.,w1),k0+wd*.155+vec2(0.,w2),.011,.004));
     d=mn(d,cap(p,uJ[4],uJ[5],.036,.028),.022);d=min(d,cap(p,uJ[5],uJ[6],.027,.017));d=min(d,length(p-uJ[6])-.021);
     d=mn(d,cap(p,uJ[7],uJ[8],.037,.029),.022);d=min(d,cap(p,uJ[8],uJ[9],.028,.018));d=min(d,length(p-uJ[9])-.022);
     float lg=cap(p,uJ[10],uJ[11],.066,.074);lg=mn(lg,cap(p,uJ[13],uJ[14],.066,.074),.075);lg=mn(lg,cap(p,uJ[11],mix(uJ[11],uJ[12],.35),.072,.080),.03);lg=mn(lg,cap(p,uJ[14],mix(uJ[14],uJ[15],.35),.072,.080),.03);
     lg+=sin(p.x*70.+p.y*16.+uT*1.5)*.0016;d=mn(d,lg,.03);
     d=min(d,cap(p,uJ[11],uJ[12],.034,.020));d=min(d,cap(p,uJ[14],uJ[15],.034,.020));d=min(d,cap(p,uJ[12],uJ[12]+vec2(.05,-.010),.018,.011));d=min(d,cap(p,uJ[15],uJ[15]+vec2(.055,-.010),.018,.011));
     for(int i=0;i<2;i++){vec2 e=i==0?uJ[5]:uJ[8],k=i==0?uJ[6]:uJ[9];vec2 g=normalize(k-e),n=vec2(-g.y,g.x);d=mn(d,cap(p,k+g*.010,k+g*.046+n*.004,.013,.008),.010);d=mn(d,cap(p,k,k+g*.026+n*.028,.009,.006),.008);}
     vec2 a=uJ[4]+vec2(.012,.020);float an=mix(4.05,3.16,uFl);vec2 g=vec2(cos(an),sin(an)),e=p-a;vec2 q=vec2(dot(e,g),dot(e,vec2(-g.y,g.x)));float sl=q.x;
     float wv=(.022*sin(sl*15.-uT*3.4)+.012*sin(sl*31.-uT*4.6))*smoothstep(0.,.2,sl)+sl*sl*mix(.25,.42,uFl);float y=q.y-wv;float hw=.034+sl*.135+.010*sin(sl*24.-uT*3.);
     float sh=max(max(abs(y)-hw,sl-(.40+.03*uFl+.022*sin(y*46.+uT*1.2))),-sl);sh=max(sh,(.0+.030*smoothstep(.20,.46,sl))*step(.2,sl)-abs(y+.012));sh*=.62;
     sh=mn(sh,cap(p,uJ[4],uJ[7]+vec2(-.01,.012),.050,.040),.03);d=mn(d,sh,.02);
     return d;}
   float boat(vec2 p){if(p.y>.15||p.y<-.14)return .2;float x=p.x-.03;float top=-.012+.115*pow(abs(x)/1.02,3.),bot=-.105+.215*pow(abs(x)/1.04,2.3);return max(max(p.y-top,bot-p.y),abs(x)-1.05)*.8;}
   
#ifdef FIG
   float solid(vec2 p){return min(man(p),boat(p));}
#else
   float solid(vec2 p){return boat(p);}
#endif

   vec3 air(vec2 p){vec2 g=p-vec2(.36,.56);float r=length(g*vec2(1.,1.18));float f=fbm(p*vec2(1.3,2.6)+vec2(uT*.035,uT*.01))*.75+fbm(p*vec2(4.,7.)-vec2(uT*.06,0.))*.25;
     float gl=exp(-r*r*2.3)*1.05+exp(-r*1.55)*.42;gl*=.45+f*1.05;vec3 c=vec3(.040,.042,.046)+gl*vec3(.70,.76,.82)*.86;c*=.85+.3*f;return c;}
   uniform sampler2D uAir;uniform vec2 uRes;vec3 sky(vec2 p){return texture2D(uAir,(p*uS+uO)/uRes).rgb;}
   void main(){vec2 fc=gl_FragCoord.xy/uPr;
#ifdef AIR
     gl_FragColor=vec4(air((gl_FragCoord.xy/uPr-uO)/uS),1.);return;
#endif
     vec2 p=(fc-uO)/uS;float px=1./(uS*uPr);float wl=-.092;vec3 c;
#ifndef WATER
     {if(p.y<=wl)discard;c=sky(p);
#ifdef BODY
     float d=solid(p);vec2 dn=vec2(dFdx(d),dFdy(d));if(d<-.055)c=vec3(.010,.011,.013);else if(d<.006){vec2 n=dn/max(length(dn),1e-6);vec2 l=normalize(vec2(.62,.62)-p);float rim=pow(clamp(1.+d/.017,0.,1.),2.)*pow(max(dot(n,l),0.),1.4);float soft=pow(clamp(1.+d/.05,0.,1.),2.)*max(dot(n,l),0.)*.10;vec3 b=vec3(.010,.011,.013)+(rim*1.05+soft)*vec3(.88,.94,1.);c=mix(c,b,1.-smoothstep(-px,px,d));}
#endif
       c+=exp(-abs(p.y-wl)*26.)*.05;}
#else
     {float dy=wl-p.y;if(dy<0.)discard;float r1=ns(vec2(p.x*7.,dy*70.+uT*1.3))-.5,r2=ns(vec2(p.x*19.,dy*150.-uT*1.9))-.5;vec2 q=vec2(p.x+(r1*.075+r2*.03)*(.25+dy*3.2),wl+dy*1.02+r1*.03);c=sky(q)*.52*(1.-smoothstep(0.,1.1,dy)*.75);
#ifdef BODY
     float d=solid(q);c=mix(c,vec3(.010,.011,.013),(1.-smoothstep(-.006,.012,d))*.93);
#endif

       float gt=pow(max(ns(vec2(p.x*24.,dy*190.-uT*2.4)),0.),7.)*exp(-pow((p.x-.40)/(.24+dy*.9),2.));c+=gt*1.25*vec3(.9,.95,1.);}
#endif
     c*=uDim;c+=(h2(fc+fract(uT))-.5)*.022;gl_FragColor=vec4(c,1.);}`})));
  const main=flat.children[0], part=(m,d)=>{ const c=m.clone(); c.defines=d; c.uniforms={...S,uBx:{value:new THREE.Vector4()}}; return c; }, parts=[{},{BODY:1},{BODY:1,FIG:1},{WATER:1},{WATER:1,BODY:1},{WATER:1,BODY:1,FIG:1}].map((d,i)=>{ const o=i?new THREE.Mesh(main.geometry,part(main.material,d)):main; if(!i)main.material.uniforms={...S,uBx:{value:new THREE.Vector4()}}; o.renderOrder=i; o.frustumCulled=false; if(i)flat.add(o); return o; }), airM=main.material.clone(); airM.defines={AIR:1}; airM.uniforms={...S,uPr:{value:1},uAir:{value:null},uBx:{value:new THREE.Vector4(0,0,1,1)},uRes:{value:new THREE.Vector2(1,1)}}; const airS=new THREE.Scene(); airS.add(new THREE.Mesh(main.geometry,airM)); const RT=new THREE.WebGLRenderTarget(8,8,{type:THREE.HalfFloatType,depthBuffer:false}); S.uAir.value=RT.texture; let odd=0;
  const nR=innerWidth<820?14:30, rain=candleRain(nR), rainM=new THREE.Mesh(rain.geometry,rain.material.clone()); rainM.frustumCulled=false; rainM.material.uniforms.uMir.value=1;
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(), geo=castNet(48,17), net=new THREE.LineSegments(geo,netMaterial(false)), kn=new THREE.Points(geo,netMaterial(true)), rope=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(120),3)),new THREE.LineBasicMaterial({color:'#dfe9f3',transparent:true,depthTest:false,blending:THREE.AdditiveBlending})); [net,kn,rope].forEach(o=>o.frustumCulled=false); scene.add(rainM,rain,net,kn,rope); rainM.renderOrder=-2; rain.renderOrder=-1;
  let D=1000,T=0,tune=TUNE(()=>size()); const size=()=>{ measure(); if(!W||!H)return; const pr=Math.min(devicePixelRatio||1,1.5)*PACE.q; S.uRes.value.set(W,H); RT.setSize(Math.ceil(W*.25),Math.ceil(H*.25)); airM.uniforms.uPr.value=.25; odd=0; R.setPixelRatio(pr); R.setSize(W,H); S.uPr.value=pr; D=pixelCamera(cam,W,H); };
  const draw=()=>{ read(); dom(); const s=small?Math.min(H*.36,W*.66):Math.min(H*.60,W*.36), ox=small?W*.40:W*.30, oy=H*(small?.30:.235); S.uS.value=s; S.uO.value.set(ox,oy); S.uT.value=T;
    const a=ss(.08,.27,u), b=ss(.29,.385,u), c=ss(.40,.54,u); let P=blend(POSE.hold,POSE.wind,a); P=blend(P,POSE.fling,b); P=blend(P,POSE.rest,c); const br=Math.sin(T*1.5)*.004; for(let i=0;i<16;i++)J[i].set(P[i*2],P[i*2+1]+(i<10?br:0)); S.uFl.value=ss(.29,.40,u)*(1-ss(.5,.66,u)); S.uDim.value=1-ss(.70,.90,u)*.80;
    const w=i=>[ox+J[i].x*s,oy+J[i].y*s], h1=w(6), h2=w(9), hx=(h1[0]+h2[0])/2, hy=(h1[1]+h2[1])/2, f=clamp((u-.355)/.40), fe=1-Math.pow(1-f,1.5), op=ss(.335,.50,u), ex=W*.5, ey=H*.5;
    const cx=mix(hx,ex,fe), cy=mix(hy,ey,fe)+Math.sin(fe*Math.PI)*H*.10, cz=mix(10,D*.80,Math.pow(f,2.1)), R0=mix(s*.52,Math.min(W,H)*.50,ss(.36,.62,u));
    for(const o of [net,kn]){ const q=o.material.uniforms; q.uH.value.set(hx,hy,8); q.uC.value.set(cx,cy,cz); q.uR.value=R0; q.uOpen.value=op; q.uTilt.value=mix(.55,1,ss(.40,.62,u)); q.uTurn.value=a*-.5+u*3.2; q.uT.value=T; q.uFlap.value=mix(.5,1.3,op); q.uBurst.value=0; q.uPx.value=S.uPr.value; q.uA.value=(o===net?.92:1)*(1-ss(.82,.93,u)*.88); q.uLit.value.set(.6,.7); }
    const at=rope.geometry.attributes.position, vis=ss(.34,.38,u)*(1-ss(.60,.72,u)); rope.visible=vis>.01; rope.material.opacity=vis; if(rope.visible){ for(let i=0;i<40;i++){ const t=i/39; at.setXYZ(i,mix(h2[0],cx,t),mix(h2[1],cy,t)-Math.sin(t*Math.PI)*40*(1-f)+Math.sin(t*22-T*9)*7*Math.sin(t*Math.PI),mix(8,cz+R0*.34,t)); } at.needsUpdate=true; }
    for(const r of [rainM,rain]){ const q=r.material.uniforms; q.uBox.value.set(W,H,D); q.uS.value=u*len*.9+T*16; q.uV.value=PACE.v; q.uShow.value=1-ss(.60,.76,u); q.uSize.value=small?.5:.8; q.uFloor.value=oy-.092*s; q.uDim.value=(r===rain?.9:.22)*(1-ss(.62,.80,u)); q.uX.value.set(small?.02:.46,1.05); r.visible=u<.80; }
    if(!(odd++%2)){ R.setRenderTarget(RT); R.render(airS,fc); R.setRenderTarget(null); }
    { const wl=oy-.092*s, cl=(v,m)=>Math.min(Math.max(v,0),m), b0=cl(wl-2,H), t0=cl(wl+2,H), B=(i,x0,y0,x1,y1)=>parts[i].material.uniforms.uBx.value.set(cl(ox+x0*s,W),y0,cl(ox+x1*s,W),y1); B(0,-99,b0,99,H); B(1,-1.10,b0,1.14,cl(oy+.16*s,H)); B(2,-.68,b0,.58,cl(oy+1.13*s,H)); B(3,-99,0,99,t0); B(4,-1.16,Math.max(0,wl-.32*s),1.20,t0); B(5,-.76,0,.66,t0); }
    R.clear(); R.render(flat,fc); R.render(scene,cam); };
  let on=false,raf=0,last=0; const tick=ms=>{ raf=0; if(!on||document.hidden||window.STILL)return; PACE.step(ms); T+=clamp((ms-last)/1000,.001,.05); last=ms; tune(ms); draw(); raf=requestAnimationFrame(tick); }, wake=()=>{ if(!raf&&on&&!CALM&&!window.STILL){ last=performance.now(); raf=requestAnimationFrame(tick); } };
  const io=new IntersectionObserver(e=>{ on=e[0].isIntersecting; wake(); },{rootMargin:'120px'}); io.observe(stage); document.addEventListener('visibilitychange',wake); const ro=new ResizeObserver(()=>{ size(); draw(); }); ro.observe(stage);
  if(CALM)addEventListener('scroll',draw,{passive:true}); Object.assign(window.MAN,{ok:true,frame(t){T=t;odd=0;draw();}}); size(); draw(); box.classList.add('live');
};
if(window.THREE)boot(); addEventListener('scroll',()=>{ if(!window.MAN.ok){ read(); dom(); } },{passive:true});
}

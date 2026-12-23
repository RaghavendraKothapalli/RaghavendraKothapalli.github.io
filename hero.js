/* The portrait: about thirty thousand short strokes of light that assemble into the photo, part around the cursor,
   and settle into a framed picture as you scroll. */
{
const stage=document.getElementById('stage'), box=document.getElementById('face'), hero=document.getElementById('top');
const svg=document.getElementById('threads'), tags=[...document.querySelectorAll('.tag')], l1=document.getElementById('n1'), l2=document.getElementById('n2'), foot=document.getElementById('foot'), sayL=document.getElementById('sayL'), sayR=document.getElementById('sayR');
const IW=480, IH=1018, clamp=(v,a=0,b=1)=>Math.min(Math.max(v,a),b), ss=(a,b,v)=>{ v=clamp((v-a)/(b-a)); return v*v*(3-2*v); }, mix=(a,b,t)=>a+(b-a)*t;
let W=1,H=1,small=false,U=null,scr=0; const pose={x:0,y:0,s:1};
let spots=[],top0=0,len=1,oldQ=-1; const layout=()=>{ W=stage.clientWidth; H=stage.clientHeight; small=W<820; top0=hero.offsetTop; len=hero.offsetHeight-H; oldQ=-1; spots=tags.map(el=>{ const a=el.dataset.at.split(',').map(Number); return {u:a[0],v:a[1],r:el.offsetLeft+(a[2]<0?el.offsetWidth+10:-10),s:el.offsetTop+el.offsetHeight*.5}; }); };
const place=()=>{ const q=clamp(((window.THREE&&!CALM&&!window.STILL?PACE.y:scrollY)-top0)/len); scr=q; const k=ss(.05,.40,q);
  const h0=small?H*1.02:H*1.34, y0=small?H*.215:H*.085, cw=small?W*.86:Math.min(W*.40,H*.86), ch=small?H*.42:H*.80, cx=small?W/2:W*.94-cw/2, cy=small?H*.31:H*.55, h1=ch*(small?1.85:1.42), y1=cy-ch/2+ch*.09;
  pose.s=mix(h0,h1,k)/IH; pose.x=mix(small?W*.47:W*.505,cx+ch*.02,k)-IW*pose.s/2; pose.y=mix(y0,y1,k); pose.k=k; pose.card=[cx,cy,mix(W*1.02,cw,k),mix(H*1.02,ch,k),mix(0,3,k)];
  if(Math.abs(q-oldQ)<1e-5)return; oldQ=q; const o=ss(.03,.27,q); l1.style.transform=`translate3d(0,${-o*H*.5}px,0)`; l2.style.transform=`translate3d(0,${o*H*.75}px,0)`; l1.style.opacity=l2.style.opacity=1-ss(.14,.30,q); const f=1-ss(.02,.16,q); foot.style.opacity=f; foot.style.visibility=f?'':'hidden'; svg.style.opacity=f; tags.forEach(t=>{t.style.opacity=f;t.style.visibility=f?'':'hidden';});
  const a=ss(.27,.40,q), b=ss(.46,.60,q); sayL.style.setProperty('--p',a); sayR.style.setProperty('--p',b); };
/* threads from each label to the part of the picture it is about */
const paths=tags.map(()=>{ const g=document.createElementNS('http://www.w3.org/2000/svg','path'), c=document.createElementNS('http://www.w3.org/2000/svg','circle'); c.setAttribute('r',4.5); svg.append(g,c); return [g,c]; });
const strings=t=>tags.forEach((el,i)=>{ const {u,v,r,s}=spots[i], x=pose.x+u*pose.s, y=pose.y+v*pose.s, d=Math.hypot(x-r,y-s), sag=d*.16+Math.sin(t*1.1+i*2)*5; paths[i][0].setAttribute('d',`M${r} ${s}C${mix(r,x,.35)} ${s+sag} ${mix(r,x,.72)} ${y+sag} ${x} ${y}`); paths[i][1].setAttribute('cx',x); paths[i][1].setAttribute('cy',y); });
layout(); place(); strings(0);
let paint=null; window.HERO={ok:false,frame(){}};
const boot=img=>{
  let R; try{ R=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:'high-performance'}); }catch(e){ return; }
  R.outputEncoding=THREE.LinearEncoding; R.setClearColor(0,0); box.append(R.domElement);
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(); let D=1000;
  const full=document.createElement('canvas'); full.width=img.naturalWidth; full.height=img.naturalHeight; full.getContext('2d').drawImage(img,0,0); const c=document.createElement('canvas'); c.width=IW;c.height=IH; const g=c.getContext('2d',{willReadFrequently:true}); g.imageSmoothingQuality='high'; g.drawImage(img,0,0,IW,IH); const px=g.getImageData(0,0,IW,IH).data, A=(x,y)=>x<0||y<0||x>=IW||y>=IH?0:px[(y*IW+x)*4+3]/255, L=(x,y)=>{ const i=(y*IW+x)*4; return (px[i]*.3+px[i+1]*.59+px[i+2]*.11)/255; };
  const tex=new THREE.Texture(full); tex.needsUpdate=true; tex.minFilter=THREE.LinearFilter; tex.generateMipmaps=false; tex.premultiplyAlpha=true;
  U={uTex:{value:tex},uP:{value:new THREE.Vector3()},uH:{value:1},uT:{value:0},uIn:{value:0},uK:{value:0},uM:{value:new THREE.Vector2(-999,-999)},uV:{value:new THREE.Vector2()},uLens:{value:0},uCard:{value:new THREE.Vector4()},uRad:{value:0},uOut:{value:0},uPx:{value:1},uTilt:{value:new THREE.Vector2()},uHit:{value:[0,1,2].map(()=>new THREE.Vector3(0,0,-9))}};
  const COMMON=`uniform vec3 uP;uniform float uH,uT,uIn,uK,uLens,uRad,uPx,uOut;uniform vec2 uM,uV,uTilt;uniform vec4 uCard;uniform vec3 uHit[3];
   float sweep(vec2 h){float s=(h.x-uCard.x)*.45+h.y;float c=mod(uT-1.5,7.5)/2.6;return exp(-pow((s-mix(-.3,1.5,c)*uH)/(uH*.10),2.))*(1.-uK)*step(3.,uT);}
   float frame(vec2 p){vec2 q=abs(p-uCard.xy)-uCard.zw*.5+uRad;return 1.-smoothstep(-.7,.7,length(max(q,0.))+min(max(q.x,q.y),0.)-uRad);}`;
  /* the photo itself, graded to near-monochrome */
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(1,1,1,1),new THREE.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:COMMON+`varying vec2 u,s;void main(){u=position.xy+.5;vec2 p=vec2(uP.x+u.x*${IW}.*uP.z,uH-uP.y-(1.-u.y)*${IH}.*uP.z);s=vec2(p.x,uH-p.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);}`,
    fragmentShader:COMMON+`varying vec2 u,s;uniform sampler2D uTex;void main(){vec4 t=texture2D(uTex,u);if(t.a<.01)discard;vec3 c=t.rgb/t.a;float l=dot(c,vec3(.32,.56,.12));
      l=pow(l,.92);l=mix(l,l*l*(3.-2.*l),.55);vec3 m=vec3(l)*vec3(.95,.985,1.);m=mix(m,c*vec3(.98,.95,.93),.42*uK);
      float side=.62+.5*smoothstep(.25,.95,u.x);m*=side;
      float d=length(s-uM);float lens=uLens*(1.-smoothstep(70.,165.,d));float a=max(max(mix(.62,1.,uK),lens),sweep(s)*.95)*uIn;
      float gone=1.-smoothstep(-.10,.06,(1.-u.y)*1.1-uOut*1.25+.12+.05*sin(u.x*40.)*sin(u.y*70.));if(uOut<.001)gone=0.;a*=1.-gone;float v=(1.-gone)*smoothstep(uCard.y+uCard.w*.5,uCard.y+uCard.w*.5-uH*mix(.27,.20,uK),s.y)*t.a*frame(s);a*=v;gl_FragColor=vec4(m*a,v*max(a,smoothstep(.30,.55,uIn)));}`}));
  /* the strokes */
  const pos=[],info=[],step=innerWidth<820?2.9:2.45; for(let y=1;y<IH-1;y+=step) for(let x=1;x<IW-1;x+=step){ const X=Math.round(x),Y=Math.round(y),a=A(X,Y); if(a<.35)continue; let l=L(X,Y), e=0; for(const [i,j] of [[6,0],[-6,0],[0,-6],[5,-5],[-5,-5]]) e=Math.max(e,a-A(X+i,Y+j)); const edge=clamp(e*1.2), gr=Math.abs(L(clamp(X+2,0,IW-1),Y)-L(clamp(X-2,0,IW-1),Y))+Math.abs(L(X,clamp(Y+2,0,IH-1))-L(X,clamp(Y-2,0,IH-1))); l=clamp(Math.pow(l,1.25)*1.25+gr*.38); if(l<.10&&edge<.3&&Math.random()<.55)continue; pos.push(X,Y,0); info.push(l,edge,Math.random(),Math.random()); }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('info',new THREE.Float32BufferAttribute(info,4));
  const pts=new THREE.Points(geo,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader:COMMON+`attribute vec4 info;varying float vL,vA,vR,vS;varying vec3 vC;
     void main(){vec2 h=vec2(uP.x+position.x*uP.z,uP.y+position.y*uP.z);float l=info.x,r1=info.z,r2=info.w;
      float del=r1*.42+position.y/${IH}.*.28;float k=clamp((uIn*1.75-del)/.95,0.,1.);k=1.-pow(1.-k,4.);
      float an=r2*6.283;vec2 from=vec2(uCard.x,uH*.4)+vec2(cos(an),sin(an))*(uH*(.55+r1*.8));float sw=(1.-k)*3.2;vec2 off=from-h;off=mat2(cos(sw),sin(sw),-sin(sw),cos(sw))*off;vec2 p=h+off*(1.-k);
      float z=(l-.35)*46.*uP.z*(1.-uK*.55)+(1.-k)*(r2-.5)*900.;
      float mv=0.;float sw2=sweep(h);z+=sw2*46.;mv+=sw2*.22;float yy=position.y/1018.;float od=clamp((uOut*1.25-yy*1.1-.06)/.34,0.,1.);p+=vec2(sin(r1*31.+uOut*5.)*150.*od,-od*od*uH*(.55+r2*1.1));z+=od*(r2-.3)*500.;vec2 d=p-uM;float q=length(d)+.001;float f=exp(-q*q/(2.*74.*74.));p+=(d/q*34.+vec2(-d.y,d.x)/q*16.*sin(uT*1.7+r1*6.)+uV*.5)*f*uLens;z+=f*uLens*(50.+r2*90.);mv+=f*uLens;
      for(int i=0;i<3;i++){float t=uT-uHit[i].z;if(t>0.&&t<2.4){vec2 e=p-uHit[i].xy;float g=length(e)+.001;float pull=smoothstep(0.,.32,t)*(1.-smoothstep(.36,.52,t))*exp(-g*g/52000.);float ring=exp(-pow((g-(t-.42)*980.)/95.,2.))*step(.42,t)*exp(-(t-.42)*1.5);p-=e*pull*.42;p+=e/g*ring*(70.+r1*150.);z+=ring*(140.+r2*420.);mv+=ring+pull*.5;}}
      p+=vec2(sin(uT*.9+r1*20.),cos(uT*.8+r2*20.))*.55;
      p+=uTilt*z*.0022*vec2(1.,-1.)*40.*.12;
      vec4 mvp=modelViewMatrix*vec4(p.x,uH-p.y,z,1.);gl_Position=projectionMatrix*mvp;
      float lens=uLens*(1.-smoothstep(48.,128.,length(h-uM)));
      vS=l;vR=r1;vL=clamp(l*1.05+info.y*.55,0.,1.);vA=k*mix(1.,.0,uK)*(1.-lens*.92)*frame(p)*mix(smoothstep(uH,uH*.72,p.y),1.,uK);vA=max(vA,min(max(mv-.25,0.),1.)*k*.9*frame(p));vA*=1.-sw2*.75;vA=max(vA,smoothstep(0.,.08,od)*(1.-od*od)*.95);
      float hue=r2*6.283+uT*.6;vC=mix(vec3(.93,.965,1.),.55+.6*vec3(cos(hue),cos(hue-2.1),cos(hue+2.1)),clamp(mv*.55+info.y*.16+(1.-k)*.5,0.,.75));
      gl_PointSize=(1.2+vL*1.05)*uP.z*uPx*1.12*(1.+min(mv,1.)*.5)*(uCard.x*0.+1.)*clamp((-mvp.z>0.?(cameraPosition.z/-mvp.z):1.),.5,3.);}`,
    fragmentShader:`varying float vL,vA,vR,vS;varying vec3 vC;void main(){vec2 p=gl_PointCoord-.5;float m=vR<.5?step(abs(p.y),.24):step(abs(p.x),.24);if(vS>.72)m=1.;gl_FragColor=vec4(vC*(.05+vL*vL*.60)*m*vA,1.);}`}));
  /* the great net hanging behind him */
  const G=castNet(56,17), back=new THREE.LineSegments(G,netMaterial(false)), knots=new THREE.Points(G,netMaterial(true)); knots.material.uniforms.uA.value=.5;
  [back,knots].forEach(o=>o.frustumCulled=false);
  /* small nets thrown by a click */
  const g2=castNet(22,7), shots=[0,1,2].map(()=>{ const l=new THREE.LineSegments(g2,netMaterial(false)), k=new THREE.Points(g2,netMaterial(true)), rp=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(75),3)),new THREE.LineBasicMaterial({color:'#dfeaf5',transparent:true,blending:THREE.AdditiveBlending,depthTest:false})); [l,k,rp].forEach(o=>{o.frustumCulled=false;o.visible=false;}); return {l,k,rp,t:-9,x:0,y:0}; });
  /* label threads */
  const TN=26, tg=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(tags.length*(TN-1)*6),3)), tm=new THREE.LineBasicMaterial({color:'#e9f1fb',transparent:true,opacity:.6,depthTest:false}), tl=new THREE.LineSegments(tg,tm), dg=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(tags.length*3),3)), dm=new THREE.ShaderMaterial({transparent:true,depthTest:false,uniforms:{uA:{value:1},uPx:U.uPx},vertexShader:'uniform float uPx;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=26.*uPx;}',fragmentShader:'uniform float uA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(.36,.28,r)+pow(max(1.-r,0.),3.)*.8;gl_FragColor=vec4(vec3(1.),min(a,1.)*uA);}'}), td=new THREE.Points(dg,dm); [tl,td].forEach(o=>o.frustumCulled=false);
  const threads=f=>{ tl.visible=td.visible=f>.01; if(!tl.visible)return; tm.opacity=.6*f; dm.uniforms.uA.value=f; const a=tg.attributes.position.array, d=dg.attributes.position.array; let n=0; spots.forEach((o,i)=>{ const x=pose.x+o.u*pose.s,y=pose.y+o.v*pose.s,sag=Math.hypot(x-o.r,y-o.s)*.16+Math.sin(T*1.1+i*2)*5; let px=0,py=0; for(let j=0;j<TN;j++){ const t=j/(TN-1),m=1-t,b0=m*m*m,b1=3*m*m*t,b2=3*m*t*t,b3=t*t*t,X=b0*o.r+b1*mix(o.r,x,.35)+b2*mix(o.r,x,.72)+b3*x,Y=H-(b0*o.s+b1*(o.s+sag)+b2*(y+sag)+b3*y); if(j){ a[n++]=px;a[n++]=py;a[n++]=0;a[n++]=X;a[n++]=Y;a[n++]=0; } px=X;py=Y; } d[i*3]=x;d[i*3+1]=H-y;d[i*3+2]=0; }); tg.attributes.position.needsUpdate=dg.attributes.position.needsUpdate=true; };
  const rain=candleRain(small?14:34); rain.renderOrder=1.5; rain.material.depthTest=true;
  scene.add(rain,tl,td); tl.renderOrder=20; td.renderOrder=21;
  scene.add(back,knots,quad,pts,...shots.flatMap(s=>[s.l,s.k,s.rp])); [back,knots,quad,pts,...shots.flatMap(s=>[s.l,s.k,s.rp])].forEach((o,i)=>o.renderOrder=i);
  let T=0,mx=-999,my=-999,lx=0,ly=0,vx=0,vy=0,lens=0,want=0,tx=0,ty=0,gx=0,gy=0,next=0,born=0;
  const tune=TUNE(()=>size()); const size=()=>{ layout(); if(!W||!H)return; const pr=Math.min(devicePixelRatio||1,small?1.75:1.5)*PACE.q; R.setPixelRatio(pr); R.setSize(W,H); D=pixelCamera(cam,W,H); U.uH.value=H; U.uPx.value=pr; place(); };
  const cast=(x,y)=>{ const s=shots[next=(next+1)%3]; s.t=T; s.x=x; s.y=y; s.r=small?95:150; U.uHit.value[next].set(x,y,T+.30); };
  const draw=()=>{ place(); threads(1-ss(.02,.16,scr)); { const u=rain.material.uniforms, a=ss(.16,.50,scr); rain.visible=a>.01; u.uBox.value.set(W,H,D); u.uS.value=scr*len+T*14; u.uV.value=PACE.v; u.uShow.value=a; u.uSize.value=small?.6:1; u.uDim.value=.8; } U.uOut.value=ss(.80,1,scr); U.uT.value=T; U.uP.value.set(pose.x,pose.y,pose.s); U.uK.value=ss(.45,1,pose.k); U.uCard.value.set(...pose.card.slice(0,4)); U.uRad.value=pose.card[4]; U.uM.value.set(lx,ly); U.uV.value.set(clamp(vx,-60,60),clamp(vy,-60,60)); U.uLens.value=lens*(1-U.uK.value); U.uTilt.value.set(tx,ty);
    const k=pose.k, rr=Math.hypot(W,H)*.62*(1-k*.25), born2=ss(0,1,U.uIn.value); for(const o of [back,knots]){ const u=o.material.uniforms; u.uT.value=T*.5; u.uC.value.set(W*(small?.55:.53)+tx*-14,H*(small?.68:.66)+ty*10,-H*.55+k*H*.2); u.uR.value=rr*(.35+.65*born2); u.uTurn.value=T*.018+k*.9; u.uTilt.value=1; u.uFlap.value=1.1; u.uBurst.value=ss(.35,1,k)*.9; u.uA.value=(o===back?.20:.34)*born2; u.uPx.value=U.uPx.value*.7; u.uLit.value.set(.75,.55); }
    shots.forEach(s=>{ const t=T-s.t, on=t<1.75&&t>=0; s.l.visible=s.k.visible=on; s.rp.visible=t<.5&&t>=0; if(!on)return; const f=clamp(t/.30), fx=mix(W*.5,s.x,f), fy=mix(H+30,s.y,f), arc=Math.sin(f*Math.PI)*-50; for(const o of [s.l,s.k]){ const u=o.material.uniforms; u.uC.value.set(fx,H-fy-arc,mix(260,20,f)); u.uR.value=s.r*mix(.10,1,ss(.10,.42,t))*(1-.24*ss(.42,.62,t)); u.uTurn.value=t*2.2; u.uT.value=T*3; u.uFlap.value=1.6*(1-ss(.2,.6,t))+.3; u.uBurst.value=ss(.70,1.7,t)*1.3; u.uA.value=(o===s.l?.95:.9)*(1-ss(1.1,1.75,t)); u.uPx.value=U.uPx.value*.9; }
      if(s.rp.visible){ const a=s.rp.geometry.attributes.position, e=1-ss(.3,.5,t); for(let i=0;i<25;i++){ const q=i/24; a.setXYZ(i,mix(W*.5,fx,q)+Math.sin(q*18-t*40)*16*(1-f)*Math.sin(q*Math.PI),H-mix(H+30,fy,q)-arc*q,mix(260,20,q)); } a.needsUpdate=true; s.rp.material.opacity=.9*e; } });
    R.render(scene,cam); };
  const step2=dt=>{ T+=dt; born+=dt*(born<3?1.35:1); U.uIn.value=CALM?1:clamp(born/2.6); const e=1-Math.exp(-dt*13); if(mx>-900){ const ox=lx,oy=ly; lx+=(mx-lx)*e; ly+=(my-ly)*e; vx=mix(vx,(lx-ox)/dt*.05,.2); vy=mix(vy,(ly-oy)/dt*.05,.2); } lens+=(want-lens)*(1-Math.exp(-dt*6)); tx+=(gx-tx)*e*.3; ty+=(gy-ty)*e*.3; };
  let raf=0,last=0,on=true; const tick=ms=>{ raf=0; if(!on||document.hidden||window.STILL)return; PACE.step(ms); step2(clamp((ms-last)/1000,.001,.08)); last=ms; tune(ms); draw(); raf=requestAnimationFrame(tick); }, wake=()=>{ if(!raf&&!CALM&&!window.STILL&&on){ last=performance.now(); raf=requestAnimationFrame(tick); } };
  const io=new IntersectionObserver(e=>{ on=e[0].isIntersecting; wake(); }); io.observe(stage); document.addEventListener('visibilitychange',wake);
  const ro=new ResizeObserver(()=>{ size(); if(CALM||window.STILL)draw(); }); ro.observe(stage);
  stage.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse')return; const r=stage.getBoundingClientRect(); if(mx<-900){lx=e.clientX-r.left;ly=e.clientY-r.top;} mx=e.clientX-r.left; my=e.clientY-r.top; gx=mx/W*2-1; gy=my/H*2-1; want=1; }); stage.addEventListener('pointerleave',()=>want=0);
  stage.addEventListener('click',e=>{ if(CALM||e.target.closest('a,button'))return; const r=stage.getBoundingClientRect(); cast(e.clientX-r.left,e.clientY-r.top); wake(); });
  Object.assign(window.HERO,{ok:true,n:pos.length/3,frame(t,m){ if(m){mx=lx=m[0];my=ly=m[1];lens=want=1;} born=T=0; step2(t); draw(); },cast(x,y,t){ cast(x,y); T+=t; draw(); }});
  size(); box.classList.add('live'); svg.style.display='none'; if(CALM){ step2(1); draw(); addEventListener('scroll',draw,{passive:true}); } else wake();
};
const img=document.getElementById('me'); const ready=()=>{ if(window.THREE)boot(img); }; img.complete&&img.naturalWidth?ready():img.addEventListener('load',ready);
addEventListener('scroll',()=>{ if(!window.HERO.ok){ place(); strings(0); } },{passive:true}); addEventListener('resize',()=>{ if(!window.HERO.ok){ layout(); place(); strings(0); } });
}

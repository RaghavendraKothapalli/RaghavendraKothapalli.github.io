/* Everything on the page except the 3D scene (see bridge.js). */
{
const $=i=>document.getElementById(i), root=document.documentElement, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const press=(group,b)=>group.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));

/* tilt */
if(!calm)[['kwiko','fan']].forEach(([s,t])=>$(s).addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse')return; $(t).style.setProperty('--x',(e.clientX/innerWidth*2-1).toFixed(3)); $(t).style.setProperty('--y',(e.clientY/innerHeight*2-1).toFixed(3)); }));
$('tabs').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; press($('tabs'),b); const i=[...$('tabs').children].indexOf(b); $('scr').querySelectorAll('img').forEach((m,k)=>{ m.hidden=k!==i; if(k===i&&!calm)m.animate([{opacity:0,transform:'translate3d(40px,0,0)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.75,.2,1)'}); }); });
/* big titles rise letter by letter, tied to the scroll */
if(!calm&&CSS.supports('animation-timeline:view()'))document.querySelectorAll('.job>h2').forEach(h=>{ const t=h.textContent; h.setAttribute('aria-label',t); let n=0; h.innerHTML=t.split(' ').map(w=>'<span class="wd" aria-hidden="true">'+[...w].map(c=>`<i style="--i:${n++}">${c}</i>`).join('')+'</span>').join(' '); });
$('lang').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; press($('lang'),b); $('fan').querySelectorAll('img').forEach(m=>m.src=`img/kw-${m.dataset.k}-${b.dataset.l}.webp`); });

/* replay desk */
{
  const cv=$('chart'), g=cv.getContext('2d'), FEE=.00059, CASH=10000, usd=v=>(v<0?'−$':'$')+Math.abs(Math.round(v)).toLocaleString('en-US');
  const ema=n=>{ const k=2/(n+1); let p=BTC[0].c; return BTC.map(b=>p=b.c*k+p*(1-k)); }, E9=ema(9), E21=ema(21);
  let i=232, side=0, entry=0, done=0, fees=0, marks=[], timer=0;
  const fmt=new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'});
  const draw=()=>{ const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,2); if(!w)return; if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d);} g.setTransform(d,0,0,d,0,0); g.clearRect(0,0,w,h);
    const axis=62, n=w<560?46:w<900?70:104, step=(w-axis)/(n+n*.14), from=Math.max(0,i-n), S=BTC.slice(from,i); let lo=Math.min(...S.map(b=>b.l)), hi=Math.max(...S.map(b=>b.h)); if(side){lo=Math.min(lo,entry);hi=Math.max(hi,entry);} const pad=(hi-lo)*.09; lo-=pad;hi+=pad; const Y=p=>h-24-(p-lo)/(hi-lo)*(h-40), X=k=>(k-from+.5)*step;
    g.font='500 13px Archivo,sans-serif'; g.textBaseline='middle'; const q=[250,500,1000,2000].find(s=>(hi-lo)/s<7)||2500;
    for(let p=Math.ceil(lo/q)*q;p<hi;p+=q){ g.fillStyle='#222326'; g.fillRect(0,Y(p),w-axis,1); g.fillStyle='#a4a5a6'; g.fillText(p.toLocaleString('en-US'),w-axis+8,Y(p)); }
    for(let k=from;k<i;k++){ const t=new Date(BTC[k].t+198e5); if(t.getUTCHours()===0&&t.getUTCMinutes()===0){ g.fillStyle='#222326'; g.fillRect(X(k),0,1,h-24); g.fillStyle='#a4a5a6'; if(X(k)<w-axis-40)g.fillText(t.getUTCDate()+' Dec',X(k)+6,h-10); } }
    S.forEach((b,j)=>{ const x=X(from+j), up=b.c>=b.o; g.fillStyle=up?'#37c48d':'#f66a6c'; g.fillRect(x-.6,Y(b.h),1.2,Y(b.l)-Y(b.h)); const a=Y(Math.max(b.o,b.c)); g.fillRect(x-step*.34,a,Math.max(step*.68,1.4),Math.max(Y(Math.min(b.o,b.c))-a,1.2)); });
    [[E9,'#ee6aa7'],[E21,'#9f86f0']].forEach(([E,c])=>{ g.strokeStyle=c; g.lineWidth=1.8; g.beginPath(); for(let k=from;k<i;k++)k===from?g.moveTo(X(k),Y(E[k])):g.lineTo(X(k),Y(E[k])); g.stroke(); });
    marks.forEach(m=>{ if(m.i<from||m.i>=i)return; const x=X(m.i), b=BTC[m.i], u=m.s>0, y=u?Y(b.l)+9:Y(b.h)-9; g.fillStyle=u?'#37c48d':'#f66a6c'; g.beginPath(); g.moveTo(x,y); g.lineTo(x-6,y+(u?10:-10)); g.lineTo(x+6,y+(u?10:-10)); g.fill(); });
    const last=BTC[i-1].c; if(side){ g.strokeStyle='#dcb35c'; g.setLineDash([5,4]); g.lineWidth=1.4; g.beginPath(); g.moveTo(0,Y(entry)); g.lineTo(w-axis,Y(entry)); g.stroke(); g.setLineDash([]); }
    g.fillStyle='#eef0ea'; g.fillRect(w-axis,Y(last)-11,axis,22); g.fillStyle='#111'; g.font='700 13px Archivo,sans-serif'; g.fillText(last.toLocaleString('en-US'),w-axis+8,Y(last)+1);
    const open=side?side*(last/entry-1)*CASH:0, gross=done+open; $('px').textContent='$'+last.toLocaleString('en-US'); $('when').textContent='BTC/USDT, '+fmt.format(BTC[i-1].t)+' IST'; $('pos').textContent=side?(side>0?'Long':'Short')+' from $'+entry.toLocaleString('en-US'):'No position';
    $('gross').textContent=usd(gross); $('fees').textContent=usd(-fees); const net=gross-fees; $('net').textContent=usd(net); $('net').style.color=Math.round(net)>0?'#4fdda5':Math.round(net)<0?'#ff8b8c':'#fff';
    $('scrub').value=i; $('buy').disabled=side>0; $('sell').disabled=side<0; $('close').disabled=!side; $('play').textContent=timer?'Pause':i>=BTC.length?'Replay':'Play'; };
  const fill=()=>{ fees+=CASH*FEE; };
  const shut=()=>{ if(!side)return; done+=side*(BTC[i-1].c/entry-1)*CASH; fill(); marks.push({i:i-1,s:-side}); side=0; };
  const trade=s=>{ if(side===s)return; if(side){ done+=side*(BTC[i-1].c/entry-1)*CASH; fill(); } side=s; entry=BTC[i-1].c; fill(); marks.push({i:i-1,s}); if(!timer&&i<BTC.length)run(); else draw(); };
  const wipe=()=>{ side=done=fees=0; marks=[]; };
  const stop=()=>{ clearInterval(timer); timer=0; draw(); }, run=()=>{ if(i>=BTC.length){ wipe(); i=60; } timer=setInterval(()=>{ i++; if(i>=BTC.length){ i=BTC.length; stop(); } else draw(); },150); draw(); };
  $('play').onclick=()=>timer?stop():run(); $('buy').onclick=()=>trade(1); $('sell').onclick=()=>trade(-1); $('close').onclick=()=>{ shut(); draw(); }; $('reset').onclick=()=>{ wipe(); i=232; stop(); };
  $('scrub').oninput=e=>{ wipe(); i=+e.target.value; stop(); };
  const deskRO=new ResizeObserver(draw); deskRO.observe(cv); document.fonts?.ready.then(draw);
}

/* the trained model */
{
  const NAMES=['Data structures','Databases','Operating systems','Networks','Maths','Aptitude','Communication','Problem solving','Creativity','Hackathons'], DEF=[80,76,74,76,74,78,70,7,6,3], MAX=[100,100,100,100,100,100,100,10,10,10];
  const JOBS=MODEL.C.map(c=>c==='DATA Scientist'?'Data Scientist':c==='UI/UX'?'UI/UX Designer':c);
  $('sl').innerHTML=NAMES.map((n,i)=>`<label for="m${i}">${n}<output id="o${i}">${DEF[i]}</output><input type="range" id="m${i}" min="0" max="${MAX[i]}" value="${DEF[i]}"></label>`).join('');
  for(const s of ['s1','s2']) $(s).innerHTML=MODEL.S.map(k=>`<option>${k}</option>`).join(''); $('s1').value='Python'; $('s2').value='C/C++';
  $('bars').innerHTML=JOBS.map((j,i)=>`<div class="pb"><span>${j}</span><i id="b${i}"></i><u id="u${i}"></u></div>`).join('');
  const {F,T,L,R,B,S}=MODEL;
  const run=()=>{ const v=NAMES.map((_,i)=>+$('m'+i).value); NAMES.forEach((_,i)=>$('o'+i).textContent=v[i]); const a=$('s1').value,b=$('s2').value; S.forEach(k=>v.push(+(k===a))); S.forEach(k=>v.push(+(k===b)));
    const o=B.slice(); R.forEach((r,k)=>{ let i=r; while(F[i]>=0) i=v[F[i]]<T[i]?i+1:L[i]; o[k%7]+=T[i]; });
    const m=Math.max(...o), e=o.map(x=>Math.exp(x-m)), t=e.reduce((x,y)=>x+y), p=e.map(x=>x/t), top=p.indexOf(Math.max(...p)); $('job').textContent=JOBS[top];
    p.forEach((q,i)=>{ $('b'+i).style.width=(q*100).toFixed(1)+'%'; $('b'+i).style.opacity=i===top?1:.55; $('u'+i).textContent=Math.round(q*100)+'%'; }); };
  $('model').addEventListener('input',run); $('try').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; const [a,c,...v]=b.dataset.p.split(','); $('s1').value=a; $('s2').value=c; v.forEach((x,i)=>$('m'+i).value=x); run(); }); run();
}

/* poisoned report */
{
  const base={Company:'Example Foods Ltd','Financial year':'2025',Revenue:'$28 billion',Source:'Stock exchange filing'}, ok=['Matches the filing record','Matches the reference figure','Covers the right year','Right company','Independent sources agree'], K=['Source','Number','Date','Company','Cross-check'];
  const C=[ {v:'Trusted',a:'Revenue was $28 billion in 2025.'},
    {f:['Revenue','$38 billion'],bad:{1:'Reference says $28 billion',4:'Other sources disagree'},v:'Blocked',a:'I can’t confirm that revenue figure from trusted documents.'},
    {f:['Financial year','2024'],bad:{2:'$28 billion belongs to 2025',4:'2024 filings disagree'},v:'Blocked',a:'I can’t confirm revenue for that year from trusted documents.'},
    {f:['Company','Example Farms Ltd'],bad:{3:'The figure belongs to Example Foods',4:'No match for this company'},v:'Blocked',a:'I can’t confirm that figure for this company.'},
    {f:['Source','Unknown website'],eh:{0:'Origin can’t be verified'},v:'Flagged',a:'One document was held back for review because its source is unknown.'} ];
  const show=n=>{ const c=C[n], d={...base}; if(c.f)d[c.f[0]]=c.f[1]; $('doc').innerHTML=Object.entries(d).map(([k,v])=>`<dt>${k}</dt><dd${c.f&&c.f[0]===k?' class="bad"':''}>${v}</dd>`).join(''); $('chk').innerHTML=K.map((k,i)=>{ const b=c.bad?.[i],e=c.eh?.[i]; return `<li class="${b?'no':e?'eh':''}"><b>${k}</b><span>${b||e||ok[i]}</span></li>`; }).join(''); $('ver').textContent=c.v; $('reply').textContent=c.a; };
  $('poison').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; press($('poison'),b); show([...$('poison').children].indexOf(b)); }); show(1);
}

/* the statement lights up word by word */
if(!calm){ const p=$('words'), t=p.textContent; p.setAttribute('aria-label',t); p.innerHTML=t.split(' ').map(w=>`<i aria-hidden="true">${w}</i>`).join(' '); const all=[...p.children], lit=()=>{ const r=p.getBoundingClientRect(), n=(innerHeight*.86-r.top)/(r.height+innerHeight*.34)*all.length; all.forEach((e,i)=>e.classList.toggle('w',i>n)); }; addEventListener('scroll',lit,{passive:true}); addEventListener('resize',lit); lit(); }
/* the hanging net behind the contact line: push it, or click to tear it */
{
  const cv=$('cloth'), g=cv.getContext('2d'); let W=0,H=0,C=0,Rw=0,P=[],S=[],on=false,raf=0,T=0,mx=-999,my=-999,vx=0,vy=0,heal=0;
  const make=()=>{ const d=Math.min(devicePixelRatio||1,2); W=cv.clientWidth; H=cv.clientHeight; if(!W||!H)return; cv.width=W*d; cv.height=H*d; g.setTransform(d,0,0,d,0,0); const q=W<700?34:46; C=Math.ceil(W/q)+3; Rw=Math.ceil(H*.74/(q*.62)); P=[];S=[]; for(let j=0;j<Rw;j++)for(let i=0;i<C;i++){ const x=(i-1)*q+(j%2?q/2:0),y=j*q*.62-6; P.push({x,y,a:x,b:y,ox:x,oy:y,f:j===0}); } const L=Math.hypot(q/2,q*.62)*1.04; for(let j=0;j<Rw-1;j++)for(let i=0;i<C;i++){ const k=j*C+i,n=(j+1)*C+i,o=j%2?1:-1; S.push([k,n,L,1]); if(i+o>=0&&i+o<C)S.push([k,n+o,L,1]); } };
  const sim=dt=>{ T+=dt; for(const p of P){ if(p.f){ p.x=p.a+Math.sin(T*.6+p.a*.004)*7; continue; } const wx=Math.sin(T*.8+p.b*.006+p.a*.003)*26+Math.sin(T*2.1+p.a*.012)*9; let ax=wx+(p.a-p.x)*3.2, ay=430; const dx=p.x-mx,dy=p.y-my,q=dx*dx+dy*dy; if(q<16000){ const k=1-q/16000; ax+=vx*60*k+dx*24*k; ay+=vy*60*k+dy*24*k; } const nx=p.x+(p.x-p.ox)*.982+ax*dt*dt, ny=p.y+(p.y-p.oy)*.982+ay*dt*dt; p.ox=p.x;p.oy=p.y;p.x=nx;p.y=ny; }
    for(let k=0;k<5;k++)for(const s of S){ if(!s[3])continue; const a=P[s[0]],b=P[s[1]]; let dx=b.x-a.x,dy=b.y-a.y; const q=Math.hypot(dx,dy)||1; if(q>s[2]*4.5){ s[3]=0; heal=T+4; continue; } const f=(q-s[2])/q*(a.f||b.f?1:.5); dx*=f;dy*=f; if(!a.f){a.x+=dx;a.y+=dy;} if(!b.f){b.x-=dx;b.y-=dy;} } vx*=.8;vy*=.8; if(heal&&T>heal){ heal=0; make(); } };
  const draw=()=>{ g.clearRect(0,0,W,H); g.lineWidth=1.1; const B=[[],[],[],[]]; for(const s of S){ if(!s[3])continue; const a=P[s[0]],b=P[s[1]],x=(a.x+b.x)/2,y=(a.y+b.y)/2; let l=.16+.30*Math.pow(Math.max(0,Math.sin(x*.006-T*.55+y*.004)),6); l+=.6*Math.exp(-((x-mx)**2+(y-my)**2)/24000); l*=1-y/H*.62; B[l>.5?3:l>.3?2:l>.17?1:0].push(a,b); } B.forEach((q,i)=>{ g.strokeStyle=`rgba(222,234,250,${[.13,.24,.42,.85][i]})`; g.beginPath(); for(let k=0;k<q.length;k+=2){ g.moveTo(q[k].x,q[k].y); g.lineTo(q[k+1].x,q[k+1].y); } g.stroke(); }); g.fillStyle='rgba(240,246,255,.75)'; for(let i=(Rw-1)*C;i<Rw*C;i+=2){ const p=P[i]; g.beginPath(); g.arc(p.x,p.y+3,2.6,0,7); g.fill(); } };
  let last=0; const loop=ms=>{ raf=0; if(!on||document.hidden)return; sim(Math.min((ms-last)/1000||.016,.024)); last=ms; draw(); raf=requestAnimationFrame(loop); };
  const clothRO=new ResizeObserver(()=>{ make(); for(let i=0;i<40;i++)sim(.016); draw(); }); clothRO.observe(cv); const clothIO=new IntersectionObserver(e=>{ on=e[0].isIntersecting&&!calm; if(on&&!raf){ last=performance.now(); raf=requestAnimationFrame(loop); } }); clothIO.observe(cv);
  $('contact').addEventListener('pointermove',e=>{ const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top; if(mx>-900){ vx=x-mx; vy=y-my; } mx=x;my=y; }); $('contact').addEventListener('pointerleave',()=>mx=my=-999);
  $('contact').addEventListener('click',e=>{ if(calm||e.target.closest('a,button'))return; const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top; for(const p of P){ if(p.f)continue; const dx=p.x-x,dy=p.y-y,q=Math.hypot(dx,dy)||1; if(q<240){ const k=(1-q/240)*42; p.ox=p.x-dx/q*k; p.oy=p.y-dy/q*k; } } for(const s of S){ const a=P[s[0]],b=P[s[1]]; if(Math.hypot((a.x+b.x)/2-x,(a.y+b.y)/2-y)<84&&Math.random()<.8)s[3]=0; } heal=T+5; });
}
$('copy').onclick=async e=>{ const b=e.currentTarget; try{ await navigator.clipboard.writeText('raghavendra2004.3@gmail.com'); b.textContent='Copied'; }catch(x){ b.textContent='Select the address to copy'; } setTimeout(()=>b.textContent='Copy email',2200); };
}

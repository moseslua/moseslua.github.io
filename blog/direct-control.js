// Seven independent illustrations. All numbers are computed locally.
(() => {
'use strict';
const ink='#1d1d1d', grey='#686868', teal='#191919', red='#666666', line='#cfcfcf';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(e,q)=>e.querySelector(q);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const fmt=v=>v.toLocaleString('en-US',{maximumFractionDigits:2});
const button=(name,text,cls='')=>`<button type="button" class="${name} ${cls}">${text}</button>`;
const slider=(name,label,min,max,v,step=1)=>`<label>${label}<input type="range" class="${name}" min="${min}" max="${max}" step="${step}" value="${v}"><output class="${name}-v">${v}</output></label>`;
const svg=(w,h,label,cls='')=>`<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"></svg>`;
const txt=(x,y,text,c=ink,size=14,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${c}">${text}</text>`;
const circle=(x,y,r,c,attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${attr}/>`;
const seg=(x,y,X,Y,c=line,w=1,extra='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
function figure(n,name,note,html) {
  const f=document.getElementById('demo-'+n);
  f.className='lab';
  f.innerHTML=`<figcaption><span class="number">0${n}</span>${name}</figcaption><div class="note">${note}</div>${html}`;
  f.hidden=false;
  return f;
}
function cake(x,y,k=1) {
  return `<g transform="translate(${x} ${y}) scale(${k})">
  <ellipse rx="34" ry="15" cy="9" fill="#212121" opacity=".1"/>
  <ellipse rx="34" ry="15" cy="6" fill="white" stroke="#b7b7b7"/>
  <ellipse rx="27" ry="10" cy="6" fill="none" stroke="#e3e3e3"/>
  <path d="M-19,-13 L21,-6 V9 L-19,5 Z" fill="#d8d8d8" stroke="#8d8d8d"/>
  <path d="M-19,-6 L21,-1 V3 L-19,-2 Z" fill="#5c5c5c"/>
  <path d="M-19,-13 L21,-6 V-3 L-19,-10Z" fill="white"/>
  <path d="M-19,-13 Q-8,-23 7,-19 L21,-6Z" fill="#f9f9f9" stroke="#9d9d9d"/>
  <path d="M-9,-21 Q-3,-30 3,-22 Q6,-17 -3,-13 Q-10,-16 -9,-21Z" fill="#656565"/>
  <path d="M-3,-22 l-6,-5 6,1 4,-4 1,6Z" fill="#646464"/>
  </g>`;
}
function point(s,e){
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(s.getScreenCTM().inverse());
  return [p.x,p.y];
}
function drag(s,start,move) {
  let active=null;
  s.onpointerdown=e=>{
    if(active!==null || e.button!==0) return;
    const id=start(...point(s,e));
    if(id==null) return;
    active=id;s.setPointerCapture(e.pointerId);move(active,...point(s,e));
  };
  s.onpointermove=e=>{if(active!==null && s.hasPointerCapture(e.pointerId))move(active,...point(s,e));};
  s.onlostpointercapture=s.onpointercancel=()=>{active=null};
}
function ranges(f,change) {
  f.querySelectorAll('input').forEach(el=>el.oninput=change);
  return (id,unit='',prefix='')=>{
    const val=+$(f,'.'+id).value;
    $(f,'.'+id+'-v').textContent=prefix+fmt(val)+unit;
    return val;
  };
}
function press(f,name,on) {$(f,'.'+name).setAttribute('aria-pressed',String(on));}
function onScreen(f,callback){
  const observer=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting) { observer.disconnect(); callback(); }
  },{threshold:0.15});observer.observe(f);
}
// Word scores are an illustrative distribution over these five choices.
{
  const f=figure(1,'the scrambled sentence','tap or drag a word into the next space. tap a placed word to undo it.',
    '<div class="rail bank"></div><div class="rail slots"></div><div class="prob"></div><div class="row"><span class="hint note" aria-live="polite"></span>'+button('reset','reset','end')+'</div>');
  const words=['cake','to','eat','want','i'],order=[4,3,1,2,0];
  const scores=[[8,9,13,15,55],[4,2,25,67,2],[30,61,4,2,3],[8,1,88,2,1],[94,2,1,1,2]];
  let chosen=[];
  const bank=$(f,'.bank'), slots=$(f,'.slots');
  bank.innerHTML=words.map((w,i)=>button('tile'+i,w,'drag')).join('');
  slots.innerHTML=words.map((w,i)=>button('pos'+i,'·')).join('');
  function render(){
    const n=chosen.length, ok=chosen.every((w,i)=>order[i]===w),done=n===5&&ok;
    words.forEach((w,i)=>{
      const t=bank.children[i],slot=slots.children[i];
      t.classList.toggle('ghost',chosen.includes(i));
      t.disabled=chosen.includes(i);slot.disabled=i>=n;
      slot.textContent=i<n?words[chosen[i]]:'·';
      slot.setAttribute('aria-label',i<n?'remove '+slot.textContent:'empty word '+(i+1));
      slot.onclick=()=>{chosen.splice(i,1);render()};
    });
    $(f,'.prob').innerHTML=done?`<svg viewBox="0 0 300 60" aria-label="strawberry cake served">${cake(150,35,1.18)}</svg>`:ok?
      '<small>next word · illustrative probabilities</small><div class="bars">'+words.map((w,i)=>`<span>${w} ${scores[n][i]}%<i style="width:${scores[n][i]}%"></i></span>`).join('')+'</div>':'';
    $(f,'.hint').textContent=done?'i want to eat cake.':ok?n+' of 5 words':'try another word order.';
  }
  [...bank.children].forEach((b,i)=>{
    function add(){if(!chosen.includes(i)){chosen.push(i);render()}}
    b.onclick=add;
    let down;
    b.onpointerdown=e=>{down=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId);b.style.zIndex=1};
    b.onpointermove=e=>{if(down)b.style.transform=`translate(${e.clientX-down[0]}px,${e.clientY-down[1]}px)`};
    b.onlostpointercapture=()=>{b.style.cssText='';down=null};
    b.onpointerup=e=>{if(e.clientY>=slots.getBoundingClientRect().top-10)add()};
  });
  $(f,'.reset').onclick=()=>{chosen=[];render()};render();
}
{
  const f=figure(2,'one answer, two ways to mark it','try the same cancellation on two fractions.',
    '<div class="row">'+button('a','16 / 64')+button('b','16 / 65')+button('replay','replay','end')+'</div><div class="panel"><div class="working"></div><div class="verdict" aria-live="polite"></div></div><div class="row">'+button('outcome','outcome')+button('process','process')+'</div>');
  let d=4,process=false;
  function mark(){
    press(f,'outcome',!process);press(f,'process',process);
    $(f,'.verdict').innerHTML=process?'<b class="coral">× invalid step.</b> you can cancel common factors. a shared digit isn’t a factor.':d===4?
      '<b class="teal">✓ correct answer.</b> 16 × 4 = 64.':'<b class="coral">× wrong answer.</b> 16 × 5 = 80, not 65.';
  }
  function play(){
    press(f,'a',d===4);press(f,'b',d===5);
    $(f,'.working').innerHTML=`<span class="fraction"><span>1<span class="six">6</span></span><span><span class="six">6</span>${d}</span></span>→<span class="fraction answer"><span>1</span><span>${d}</span></span>`;
    mark();
  }
  $(f,'.a').onclick=()=>{d=4;play()};$(f,'.b').onclick=()=>{d=5;play()};
  $(f,'.replay').onclick=play;$(f,'.outcome').onclick=()=>{process=false;mark()};
  $(f,'.process').onclick=()=>{process=true;mark()};play();onScreen(f,play);
}
const tau=2*Math.PI;
function complex(x,y) {
  const a=Math.abs(x)<1e-8?'':fmt(x),b=Math.abs(y)<1e-8?'':fmt(Math.abs(y))+'i';
  return b?a+(y<0?' − ':a?' + ':'')+b:a||'0';
}
// Row j is a right shift by j. The mode with positive phase k has
// eigenvalue sum_j a_j exp(2 pi i j k / n).
{
  const f=figure(3,'one row, shifted','change the matrix size or step through the Fourier modes. each spoke represents one entry of the eigenvector.',
    '<div class="fourier">'+svg(198,216,'circulant matrix','matrix-view')+svg(216,216,'roots of unity','circle-view')+'</div>'+'<div class="mathline"></div><div class="mono vector"></div><div class="row">'+button('shift','shift rows')+button('next','next mode','dark')+'<span class="mode end"></span></div>'+slider('size','matrix size',3,8,3));
  const [s,wheel]=f.querySelectorAll('svg'),colors=['#171717','#666666','#353535','#555555','#202020','#606060','#262626','#484848'];
  let n=3,k=0;
  const val=ranges(f,()=>{n=val('size');k=0;show(true)});
  function show(animate) {
    const h=158/n,x=20,y=28,rx=108,ry=107,r=68;
    let g='',re=0,im=0,parts=[],ends=[];
    for(let j=0;j<n;j++){
      for(let l=0;l<n;l++){
        const v=(l-j+n)%n;
        const dest=x+(l+.5)*h,orig=x+(v+.5)*h;
        const period=158;
        const t=`<text x="0" y="${y+(j+.5)*h}" text-anchor="middle" dominant-baseline="central" font-size="${Math.min(24,h*.74)}" fill="${colors[v]}">${v+1}</text>`;
        g+=`<g transform="translate(${dest} 0)">${t}${j&&animate&&!reduce?`<animateTransform attributeName="transform" type="translate" from="${orig} 0" to="${orig+j*h} 0" dur=".65s" begin="${j*.11}s" fill="freeze"/>${t.replace('x="0"','x="-'+period+'"')}`:''}</g>`;
      }
    }
    g=`<defs><clipPath id="matrix-frame"><rect x="20" y="20" width="158" height="176"/></clipPath></defs><g clip-path="url(#matrix-frame)">${g}</g><path d="M18 25h-6v164h6 M180 25h6v164h-6" fill="none" stroke="${ink}" stroke-width="1.6"/>`;
    s.innerHTML=g;
    if(animate&&!reduce&&s.setCurrentTime) s.setCurrentTime(0);
    g=seg(rx-r-10,ry,rx+r+10,ry)+seg(rx,ry-r-10,rx,ry+r+10)+circle(rx,ry,r,'none',`stroke="${grey}"`);
    for(let j=0;j<n;j++){
      const angle=tau*j/n,dx=Math.cos(angle),dy=-Math.sin(angle);
      const a=rx+r*dx,b=ry+r*dy;
      const count=Array.from({length:n},(_,m)=>m).filter(m=>m*k%n===j);
      if(count.length)g+=seg(rx,ry,a,b,teal,2.3);
      g+=circle(a,b,4,count.length?teal:'#cfcfcf');
      g+=txt(rx+88*dx,ry+88*dy+5,(j===0?'1':j===1?'ω':'ω'+'⁰¹²³⁴⁵⁶⁷'[j]),ink,15);
      if(count.length>1)g+=txt(rx+39*dx,ry+39*dy-6,'×'+count.length,teal,13);
      const theta=k*angle;re+=(j+1)*Math.cos(theta);im+=(j+1)*Math.sin(theta);
      const pow=k*j%n;
      parts.push(pow===0?'1':pow===1?'ω':'ω'+'⁰¹²³⁴⁵⁶⁷'[pow]);
    }
    wheel.innerHTML=g;
    $(f,'.mode').textContent='k = '+k;
    $(f,'.vector').textContent='v = ('+parts.join(', ')+')ᵀ';
    $(f,'.mathline').textContent='Av = λv,    λ '+(Math.abs(im)>1e-7||Math.abs(re-Math.round(re))>1e-7?'≈ ':'= ')+complex(re,im);
  }
  $(f,'.shift').onclick=()=>show(true);
  $(f,'.next').onclick=()=>{k=(k+1)%n;show(false)};
  show(false);onScreen(f,()=>show(true));
}
// Analytic inverse kinematics keeps both links at their physical lengths.
function arm(base,tip,L,c) {
  const [x,y]=base,[a,b]=tip,dx=a-x,dy=b-y,d=Math.hypot(dx,dy)||1;
  const h=Math.sqrt(Math.max(0,L*L-d*d/4));
  const u=x+dx/2+dy*h/d,v=y+dy/2-dx*h/d;
  return seg(x,y,u,v,ink,12)+seg(x,y,u,v,'#c4c4c4',8)+seg(u,v,a,b,ink,10)+seg(u,v,a,b,'#e5e5e5',6)+circle(x,y,10,ink)+circle(x,y,4,'white')+circle(u,v,7,ink)+circle(u,v,3.3,'white')+circle(a,b,6,c)+circle(a,b,2,'white');
}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const cross=(x,y,c)=>circle(x,y,11,'none',`stroke="${c}" stroke-width="2"`)+seg(x-6,y,x+6,y,c,1.5)+seg(x,y-6,x,y+6,c,1.5);
{
  const f=figure(4,'move the target','drag the cross in either view, or use the arrow keys. the grey curve is the original demonstration.',
    '<div class="split">'+['fixed waypoints','movement primitive'].map((t,i)=>`<div><strong>${t}</strong>${svg(250,224,t+' reach, arrow keys move the target','drag')}<span class="error${i}"></span></div>`).join('')+'</div><div class="row">'+button('go','replay reach','dark')+button('move','shift target')+button('reset','reset','end')+'</div>');
  const views=[...f.querySelectorAll('svg')];
  const begin=[60,121],end=[188,85],base=[125,205],L=108;
  // Fit the forcing term of a point-attractor DMP to a minimum-jerk reach.
  // Phase s decays exponentially. Normalised radial basis functions encode curvature.
  const K=144,D=24,N=48,phase=t=>Math.exp(-4*t);
  function demo(t){
    t=clamp(t,0,1);
    const u=t**3*(10-15*t+6*t*t);
    return [60+128*u,121-36*u-32*Math.sin(Math.PI*u)];
  }
  const samples=Array.from({length:N},(_,i)=>{
    const t=i/(N-1),s=phase(t),eps=.0002,y=demo(t),a=demo(t-eps),b=demo(t+eps);
    const w=y.map((p,j)=>((a[j]-2*p+b[j])/(eps*eps)-K*(end[j]-p)+D*(b[j]-a[j])/(2*eps))/s);
    return {s,w,span:4*s/(N-1)};
  });
  function force(t) {
    const s=phase(t);let z=0,x=0,y=0;
    for(const a of samples){const psi=Math.exp(-(((s-a.s)/a.span)**2));z+=psi;x+=a.w[0]*psi;y+=a.w[1]*psi}
    return [s*x/z,s*y/z];
  }
  let goal=[...end],v=[0,0],p=[...begin],t=0,trails=[[],[]],last=0,frame=0;
  const route=Array.from({length:61},(_,i)=>demo(i/60).join(',')).join(' ');
  function draw(){
    views.forEach((s,i)=>{
      const pt=i?p:demo(t),c=i?teal:red;
      let html=`<polyline points="${route}" fill="none" stroke="#c2c2c2" stroke-width="2" stroke-dasharray="3 4"/>`;
      const track=trails[i];
      for(let j=1;j<track.length;j++)html+=seg(...track[j-1],...track[j],c,3,`opacity="${j/track.length}"`);
      html+=arm(base,pt,L,c)+cross(...goal,teal);
      s.innerHTML=html;
      $(f,'.error'+i).textContent=fmt(dist(pt,goal)/4)+' cm away';
    });
  }
  function step(){
    const dt=1/240,F=force(t);
    for(let i=0;i<2;i++){
      v[i]+=(K*(goal[i]-p[i])-D*v[i]+F[i])*dt;p[i]+=v[i]*dt;
    }
    t+=dt;
  }
  function tick(now){
    if(!last)last=now;
    // Accumulate fractional timesteps so a reach takes the same time across refresh rates.
    const count=clamp(Math.floor((now-last)*.085),0,48);
    last=count===48?now:last+count/.085;
    for(let i=0;i<count;i++)step();
    for(let i=0;i<2;i++){trails[i].push(i?[...p]:demo(t));if(trails[i].length>54)trails[i].shift()}
    draw();
    if(t<1.55||dist(p,goal)>.06)frame=requestAnimationFrame(tick);
    else{p=[...goal];v=[0,0];draw();frame=0;}
  }
  function play(){
    cancelAnimationFrame(frame);p=[...begin];v=[0,0];t=0;trails=[[],[]];last=0;frame=requestAnimationFrame(tick);
  }
  function move(x,y){
    goal=[clamp(x,42,208),clamp(y,40,147)];
    if(!frame){last=0;frame=requestAnimationFrame(tick)}
  }
  views.forEach(s=>{
    s.setAttribute('tabindex','0');
    drag(s,()=>1,(_,x,y)=>move(x,y));
    s.onkeydown=e=>{
      const d={ArrowRight:[5,0],ArrowLeft:[-5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];
      if(d){e.preventDefault();move(goal[0]+d[0],goal[1]+d[1])}
    };
  });
  $(f,'.go').onclick=play;
  $(f,'.move').onclick=()=>move(...(goal[0]===147?end:[147,44]));
  $(f,'.reset').onclick=()=>{goal=[...end];play()};
  draw();if(!reduce)onScreen(f,()=>{if(!frame)play()});
}
// Coordinates are in centimetres, measured in a single top-down reference frame.
{
  const f=figure(5,'halfway between two plates','drag a plate or use the buttons. the dotted cross tracks the requested centre. coordinates are in cm.',
    svg(520,270,'two draggable plates and an arm carrying a slice of cake','drag')+
    '<div class="values"><div><small>plate A</small><div class="a"></div></div><div><small>plate B</small><div class="b"></div></div><div><small>midpoint</small><div class="mid teal"></div></div></div>'+
    '<div class="row">'+button('right','A → 10 cm')+button('left','B ← 10 cm')+button('hide','hide B')+button('reset','reset')+'</div>'+
    '<div class="panel"><div class="mono action"></div><div class="values"><div><small>model calls</small><b>1</b></div><div><small>policy runs</small><b class="runs">0</b></div><div><small>target shift</small><b class="delta">0 cm</b></div></div></div>'+
    '<small>simulation · assumes one model call to write the policy</small>');
  const s=$(f,'svg'),init=[[18,22],[82,22]],code=[...document.querySelectorAll('#policy-code span')];
  let pts,visible,mid,tray,runs,frame=0;
  const xy=([x,y])=>[10+5*x,10+5*y];
  const coord=p=>'('+p.join(', ')+')';
  function draw(){
    let h='<rect x="2" y="2" width="516" height="265" rx="40" fill="#f1f1f1"/>';
    for(let i=1;i<10;i++)h+=seg(10+50*i,10,10+50*i,15,'#9a9a9a',1.5);
    if(visible)h+=seg(...xy(pts[0]),...xy(pts[1]),grey,1.2,'stroke-dasharray="6 5"');
    h+=arm([260,258],xy(tray),113,teal);
    pts.forEach((pt,i)=>{
      if(i&&!visible)return;
      const [x,y]=xy(pt);
      h+=circle(x+1,y+3,41,'#dbdbdb')+circle(x,y,41,'white','stroke="#b0b0b0"')+circle(x,y,32,'none','stroke="#d4d4d4"')+txt(x,y+6,i?'B':'A',ink,19);
    });
    h+=cake(...xy(tray),1.12);
    if(visible)h+=circle(...xy(mid),42,'none',`stroke="${teal}" stroke-width="2" stroke-dasharray="4 5"`)+cross(...xy(mid),teal);
    s.innerHTML=h;
  }
  function glide(){
    if(!visible||reduce||dist(tray,mid)<.04){if(visible)tray=[...mid];draw();frame=0;return}
    tray=tray.map((p,i)=>p+.14*(mid[i]-p));draw();frame=requestAnimationFrame(glide);
  }
  function update(){
    runs++;
    if(visible)mid=pts[0].map((p,i)=>(p+pts[1][i])/2);
    $(f,'.a').textContent=coord(pts[0]);$(f,'.b').textContent=visible?coord(pts[1]):'hidden';
    $(f,'.mid').textContent=visible?coord(mid):'unknown';
    $(f,'.delta').textContent=visible?fmt(dist(mid,[50,22]))+' cm':'hold';
    $(f,'.runs').textContent=runs;$(f,'.hide').textContent=visible?'hide B':'show B';
    $(f,'.action').textContent=visible?'move_tray_towards('+coord(mid)+')':'hold_position()';
    $(f,'.right').disabled=pts[0][0]>22;$(f,'.left').disabled=!visible||pts[1][0]<78;
    code.forEach((el,i)=>el.classList.toggle('hot',i===(visible?6:3)));
    draw();if(!frame)frame=requestAnimationFrame(glide);
  }
  function reset(){pts=init.map(p=>[...p]);visible=true;tray=[50,22];runs=0;update()}
  drag(s,(x,y)=>{const i=pts.findIndex(p=>dist([x,y],xy(p))<49);return i<0||(i&&!visible)?null:i},
    (i,x,y)=>{pts[i]=[clamp(Math.round((x-10)/5),i?68:8,i?92:32),clamp(Math.round((y-10)/5),8,42)];update()});
  $(f,'.right').onclick=()=>{pts[0][0]+=10;update()};
  $(f,'.left').onclick=()=>{pts[1][0]-=10;update()};
  $(f,'.hide').onclick=()=>{visible=!visible;update()};
  $(f,'.reset').onclick=reset;reset();
}
// One shift lasts an hour. Only waiting that cannot overlap motion counts.
{
  const f=figure(6,'the third robot','compare a simulated hour of deliveries. the striped part of the bar is time spent waiting.',
    svg(480,230,'per-robot delivery counts and fleet size')+
    '<div class="row">'+button('go','race one hour','dark')+button('reset','reset')+'<span class="clock end"></span></div><div class="controls">'+
    slider('motion','motion',10,60,20)+slider('wait','extra wait',0,30,10)+slider('demand','orders / hour',60,720,360,10)+'</div><div class="note total" aria-live="polite"></div>');
  const s=$(f,'svg'),get=ranges(f,refresh);
  let motion,wait,demand,counts,frame=0,prev;
  function robot(x,y,c,animate) {
    return `<g transform="translate(${x} ${y})"><g class="${animate?'fadein':''}"><rect x="-13" y="-5" width="26" height="18" rx="5" fill="${c}"/>${seg(-17,-6,17,-6,c,3)+circle(-8,14,3,ink)+circle(8,14,3,ink)+circle(-5,3,1.8,'white')+circle(5,3,1.8,'white')+cake(0,-12,.5)}</g></g>`;
  }
  function draw(time,animate=false){
    let html='<defs><pattern id="waiting" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#ededed"/><path d="M1 0V6" stroke="#666666" stroke-width="2"/></pattern></defs>';
    const target=[motion,motion+wait];
    counts.forEach((n,i)=>{
      const y=30+110*i,c=i?red:teal;
      const fleet=Math.ceil(demand/n);
      const served=Math.floor(time/target[i]);
      const w=285*served/counts[0];
      html+=txt(6,y,i?'direct control':'reusable policy',c,17,'start')+txt(473,y,served+' / robot',ink,17,'end');
      html+=`<rect x="7" y="${y+17}" width="285" height="15" fill="#efefef"/><rect x="7" y="${y+17}" width="${w}" height="15" fill="${c}"/>`;
      if(i)html+=`<rect x="${7+285*motion/(motion+wait)}" y="${y+17}" width="${285*wait/(motion+wait)}" height="15" fill="url(#waiting)"/>`;
      html+=txt(7,y+60,target[i]+' seconds per order',grey,15,'start');
      const icons=fleet>4?2:fleet;
      for(let j=0;j<icons;j++)html+=robot((fleet>4?395:454)-40*(icons-1-j),y+28,c,animate&&i&&j>=2);
      if(fleet>4)html+=txt(473,y+34,'+'+(fleet-icons),c,17,'end');
      html+=txt(473,y+61,fleet+' robot'+(fleet>1?'s':'')+' needed',c,15,'end');
    });
    s.innerHTML=html;
    $(f,'.clock').textContent=Math.floor(time/60)+' min';
  }
  function refresh(){
    cancelAnimationFrame(frame);
    motion=get('motion',' s');wait=get('wait',' s');demand=get('demand');
    counts=[Math.floor(3600/motion),Math.floor(3600/(motion+wait))];
    draw(3600,true);
    $(f,'.total').textContent='for '+demand+' orders per hour, the two fleets need '+Math.ceil(demand/counts[0])+' and '+Math.ceil(demand/counts[1])+' robots respectively.';
  }
  $(f,'.go').onclick=()=>{
    cancelAnimationFrame(frame);
    const start=performance.now();prev=-1;
    function tick(now){
      const time=clamp((now-start)*.6,0,3600);
      if(time-prev>36||time===3600||prev<0){draw(time,time===3600);prev=time}
      if(time<3600)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  };
  $(f,'.reset').onclick=()=>{['motion','wait','demand'].forEach((n,i)=>$(f,'.'+n).value=[20,10,360][i]);refresh()};
  refresh();
}
// Subtract expenses shared by both approaches. The slope of the cost difference
// is the saving on one order, so the crossing is independent of the common cost.
{
  const f=figure(7,'when does the policy pay for itself?','illustrative cumulative costs. assume direct control costs $0.50 per cake and the policy saves the amount below.',
    '<div class="row">'+button('shared','build once')+button('each','build per outlet')+'</div>'+
    '<div class="row"><span class="coral">┄ direct control</span><span class="teal">━ reusable policy</span></div>'+
    svg(480,242,'cumulative cost in dollars against number of cakes served')+
    '<div class="values"><div>break-even <b class="n"></b></div><div>per outlet <b class="per"></b></div></div><div class="controls">'+slider('cost','engineering',100,5000,1000,100)+slider('saving','saved / cake',1,45,10)+slider('outlets','outlets',1,200,100)+'</div>'+button('reset','reset'));
  const s=$(f,'svg'),get=ranges(f,draw);
  let shared=true;
  function draw(){
    const c=get('cost','','$'),save=get('saving','¢')/100,outlets=get('outlets'),total=c*(shared?1:outlets);
    const n=total/save,xmax=2*n,ymax=xmax*.5,x=a=>72+382*a/xmax,y=b=>197-165*b/ymax;
    const short=v=>v>=1e6?fmt(v/1e6)+'m':v>=1000?fmt(v/1000)+'k':fmt(v);
    let h=txt(7,16,'cost ($)',grey,14,'start')+txt(456,239,'cakes served',grey,14,'end');
    for(let i=0;i<=4;i++){
      const u=xmax*i/4,v=ymax*i/4;
      h+=seg(72,y(v),454,y(v),'#e2e2e2')+txt(63,y(v)+5,short(v),grey,14,'end')+txt(x(u),217,short(u),grey,14);
    }
    const mid=x(n),crossY=y(.5*n);
    h+=seg(72,y(0),454,y(ymax),red,3,'stroke-dasharray="8 6"')+seg(72,y(total),454,y(total+xmax*(.5-save)),teal,3);
    h+=seg(mid,197,mid,crossY,ink,1,'stroke-dasharray="4 5"')+circle(mid,crossY,5.5,ink,'stroke="white" stroke-width="2"');
    h+=txt(mid,crossY-28,fmt(Math.ceil(n-1e-7))+' cakes',ink,16);
    s.innerHTML=h;
    press(f,'shared',shared);press(f,'each',!shared);
    $(f,'.n').textContent=fmt(Math.ceil(n-1e-7))+' cakes';
    $(f,'.per').textContent=fmt(Math.ceil(n-1e-7)/outlets)+' on average';
  }
  $(f,'.shared').onclick=()=>{shared=true;draw()};$(f,'.each').onclick=()=>{shared=false;draw()};
  $(f,'.reset').onclick=()=>{['cost','saving','outlets'].forEach((n,i)=>$(f,'.'+n).value=[1000,10,100][i]);shared=true;draw()};
  draw();
}
})();

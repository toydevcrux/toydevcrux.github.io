const enter=document.querySelector('#enter'),audio=document.querySelector('#audio'),play=document.querySelector('#play'),status=document.querySelector('#status');const sound=document.querySelector('#sound');
function sync(){const off=audio.paused;play.textContent=off?'▶':'Ⅱ';play.ariaLabel=off?'Play music':'Pause music';sound.textContent=off?'play music':'pause music'}
function unavailable(){sync();status.textContent='audio unavailable'}
function toggle(){
 if(!audio.paused){audio.pause();return}
 if(!audio.hasAttribute('src'))audio.src=audio.dataset.src;
 else if(audio.error)audio.load();
 audio.play().catch(error=>{if(error.name!=='AbortError'&&audio.paused)unavailable()});
}
audio.onplay=audio.onplaying=audio.onpause=sync;
audio.onerror=unavailable;
play.onclick=sound.onclick=toggle;
const nav=document.querySelector('nav'),main=document.querySelector('main'),entryButtons=[...enter.querySelectorAll('button')];
// Enable the modal only after its close handler exists. The bare document stays navigable.
function enterSite(event){
 enter.classList.add('hide');enter.inert=true;
 nav.inert=main.inert=false;
 nav.querySelector('.logo').focus({preventScroll:true});
 if(event.currentTarget.dataset.sound!=='off')toggle();
 requestAnimationFrame(()=>{
  const target=sections.find(([link])=>link.hash===location.hash)?.[1];
  target?.scrollIntoView({behavior:'instant'});
  measureMenu();
 });
}
entryButtons.forEach(button=>button.addEventListener('click',enterSite));
enter.addEventListener('keydown',event=>{
 const [first,last]=entryButtons;
 if(event.key==='Escape'&&first!==last){event.preventDefault();last.click()}
 else if(event.key==='Tab'&&document.activeElement===(event.shiftKey?first:last)){
  event.preventDefault();(event.shiftKey?last:first).focus();
 }
});
nav.inert=main.inert=true;
enter.hidden=false;
entryButtons[0].focus({preventScroll:true});
const slider=document.querySelector('#level'),readout=slider.nextElementSibling;
function setVolume(){
 const value=slider.value+'%';
 audio.volume=slider.valueAsNumber/100;
 readout.value=value;
 slider.style.setProperty('--fill',value);
 slider.setAttribute('aria-valuetext',value);
}
slider.oninput=setVolume;
setVolume();

const menu=document.querySelector('.navlinks'),menuLinks=[...menu.querySelectorAll('a')],indicator=menu.querySelector('.nav-indicator');
function aimTab(link){indicator.style.left=link.offsetLeft+'px';indicator.style.width=link.offsetWidth+'px'}
function setActive(link){for(const a of menuLinks){a.classList.toggle('active',a===link);if(a===link)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}aimTab(link)}
function point(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('.navlinks a')}
function track(e){if(!menu.hasPointerCapture(e.pointerId))return;const link=point(e);if(link)aimTab(link);for(const a of menuLinks)a.classList.toggle('is-under',a===link)}
menu.onpointerdown=e=>{if(!e.isPrimary||e.button||e.ctrlKey||e.metaKey||!point(e))return;menu.setPointerCapture(e.pointerId);menu.classList.add('is-pressing');track(e)};
menu.onpointermove=track;
menu.onpointerup=e=>{if(menu.hasPointerCapture(e.pointerId))point(e)?.click()};
menu.onlostpointercapture=()=>{menu.classList.remove('is-pressing');menuLinks.forEach(a=>a.classList.remove('is-under'));aimTab(menu.querySelector('.active'))};
const sections=menuLinks.map(link=>[link,document.querySelector(link.hash)]);let sectionTops=[],menuFrame=0;
function measureMenu(){sectionTops=sections.map(([link,section])=>[link,section?.offsetTop??Infinity]);syncMenu()}
function syncMenu(){menuFrame=0;let active=menuLinks[0],line=scrollY+Math.max(innerHeight*.38,nav.getBoundingClientRect().bottom+12);for(const [link,top] of sectionTops)if(top<=line)active=link;if(!active.classList.contains('active'))setActive(active);else aimTab(active)}
function scheduleMenu(){if(!menuFrame&&!pendingTab)menuFrame=requestAnimationFrame(syncMenu)}
let pendingTab=null,tabTimer;
function selectTab(link){pendingTab=link;setActive(link);clearTimeout(tabTimer);tabTimer=setTimeout(()=>{pendingTab=null;syncMenu()},1300)}
addEventListener('hashchange',()=>{const link=menuLinks.find(item=>item.hash===location.hash);if(link)selectTab(link)});
menu.style.fontSize='14px';menu.style.fontWeight='500';
menuLinks.forEach(link=>link.addEventListener('click',()=>selectTab(link)));
addEventListener('scroll',scheduleMenu,{passive:true});
addEventListener('scrollend',()=>{pendingTab=null;syncMenu()});
addEventListener('resize',measureMenu);requestAnimationFrame(measureMenu);document.fonts.ready.then(measureMenu);
const c=document.querySelector('#snow'),x=c.getContext('2d'),snowMotion=matchMedia('(prefers-reduced-motion: reduce)');let flakes=[],snowFrame=0,snowLast=0;
function size(){if(flakes.length&&c.width===innerWidth&&c.height===innerHeight)return;c.width=innerWidth;c.height=innerHeight;flakes=Array.from({length:Math.min(90,innerWidth/10)},()=>({x:Math.random()*c.width,y:Math.random()*c.height,r:Math.random()*1.8+.4,s:Math.random()*.45+.15,d:Math.random()-.5}));}
function snowStart(){if(!snowFrame&&enter.inert&&!document.hidden&&!snowMotion.matches){snowLast=0;snowFrame=requestAnimationFrame(draw)}}
function snowStop(){if(snowFrame)cancelAnimationFrame(snowFrame);snowFrame=0;}
function draw(now){snowFrame=0;if(document.hidden||snowMotion.matches)return;const step=snowLast?Math.min(2,(now-snowLast)/16.667):1;snowLast=now;x.clearRect(0,0,c.width,c.height);x.fillStyle='#fff';for(const f of flakes){x.globalAlpha=.08+f.r/10;x.beginPath();x.arc(f.x,f.y,f.r*.72,0,7);x.fill();f.y+=f.s*step;f.x+=f.d*.15*step;if(f.y>c.height+3){f.y=-3;f.x=Math.random()*c.width}}snowFrame=requestAnimationFrame(draw)}
addEventListener('resize',size);document.addEventListener('visibilitychange',()=>document.hidden?snowStop():snowStart());snowMotion.addEventListener('change',()=>snowMotion.matches?snowStop():snowStart());size();
entryButtons.forEach(button=>button.addEventListener('click',snowStart,{once:true}));

(()=>{
const q=s=>document.querySelector(s), hero=q('.hero'),cover=q('.hero>div'),logo=q('.hero h1 img'),bg=q('.bg'),bar=q('#progress'),dust=q('#dust'),ctx=dust.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover:hover) and (pointer:fine)');
const clamp=t=>Math.min(1,Math.max(0,t));
let specks=[],frame=0,started=0;
// Sample the embedded transparent lettering once, keeping each flake on a reversible path.
function sample(){
 const w=logo.naturalWidth,h=logo.naturalHeight;if(!w||!h)return;
 const source=document.createElement('canvas');source.width=w;source.height=h;
 const g=source.getContext('2d');g.drawImage(logo,0,0);const data=g.getImageData(0,0,w,h).data;
 dust.width=w*1.5;dust.height=Math.round(h*1.8);ctx.fillStyle='#fff';
 let seed=317;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let y=1;y<h;y+=3)for(let x=1;x<w;x+=3){
  const a=data[(y*w+x)*4+3]/255;if(a<.19)continue;
  specks.push({x:x+w*.25,y:y+h*.4,at:(x/w+y/h)/2,dx:(random()-.42)*215,dy:30+random()*145,r:.9+random()*2.6,a});
 }
 schedule();
}
function dissolve(p){
 ctx.clearRect(0,0,dust.width,dust.height);
 if(p<=0||!specks.length){logo.style.maskImage='';return}
 const edge=p*1.52-.14;
 logo.style.maskImage=`linear-gradient(to bottom right,transparent ${100*edge-10}%,black ${100*edge+10}%)`;
 for(const f of specks){
  const u=(edge-f.at+.08)/.46;if(u<=0||u>=1)continue;
  const size=f.r*(1-u*u);ctx.globalAlpha=f.a*Math.min(1,6*u)*(1-u*u);
  ctx.fillRect(f.x+u*u*f.dx+Math.sin(f.y+u*5)*9*u,f.y-u*f.dy,size,size);
 }
}
function schedule(){if(!frame&&!reduce.matches&&!document.hidden)frame=requestAnimationFrame(paint)}
let last=-1,heroHeight=hero.offsetHeight,pageRange=Math.max(1,document.documentElement.scrollHeight-innerHeight);
function measure(){heroHeight=hero.offsetHeight;pageRange=Math.max(1,document.documentElement.scrollHeight-innerHeight);last=-1;schedule()}
function paint(now){
 frame=0;if(reduce.matches||document.hidden)return;
 const y=Math.max(0,scrollY),h=Math.max(1,heroHeight),t=clamp(y/h);
 bar.style.transform=`scaleX(${clamp(y/pageRange)})`;
 bg.style.transform=`translateY(${32*t}px)`;
 if(last===1&&t===1)return;
 last=t;
 const intro=started&&y<3?clamp((now-started)/1350):1;
 if(intro<1)schedule();else started=0;
 cover.style.transform=`translateY(${t*h*.35}px) scale(${1-t*.09})`;
 cover.style.opacity=1-clamp((t-.24)/.43);q('.hero .eyebrow').style.opacity=1-clamp(t/.14);q('.hero .scroll').style.opacity=1-clamp(t/.27);
 dissolve(Math.max((1-intro)**1.55,clamp(t/.55)));
}
if(logo.complete)sample();else logo.addEventListener('load',sample,{once:true});
entryButtons.forEach(button=>button.addEventListener('click',()=>{started=performance.now()+330;schedule()}));
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',measure);document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0}else schedule()});document.fonts.ready.then(measure);
for(const el of document.querySelectorAll('.hero,.world')){
 el.onpointermove=e=>{
  if(reduce.matches||!fine.matches)return;
  const rect=el.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
  el.style.setProperty('--px',x*100+'%');el.style.setProperty('--py',y*100+'%');
  if(el===hero)logo.style.transform=`perspective(950px) rotateX(${(0.5-y)*5}deg) rotateY(${(x-.5)*7}deg)`;
  else{el.style.setProperty('--rx',(.5-y)*5+'deg');el.style.setProperty('--ry',(x-.5)*6+'deg')}
 };
}
hero.onpointerleave=()=>logo.style.transform='';
// Keep natural word spacing and wrapping, including on narrow screens.
for(const title of document.querySelectorAll('#world h2,#links h2')){
 const words=title.textContent.split(' ');title.replaceChildren();
 words.forEach((word,i)=>{const span=document.createElement('span');span.className='beat';span.textContent=word;if(i)title.append(' ');title.append(span)})
}
if(!('IntersectionObserver' in window)||!Element.prototype.animate)return;
const observer=new IntersectionObserver(entries=>{
 let delay=0;
 for(const entry of entries){
  const el=entry.target;
  if(!entry.isIntersecting){if(entry.boundingClientRect.top>=innerHeight-2)el.classList.remove('seen');continue}
  if(el.classList.contains('seen'))continue;
  el.classList.add('seen');if(reduce.matches||el.matches('.section,:focus-within'))continue;
  const words=el.querySelectorAll('.beat');
  if(words.length){words.forEach((word,i)=>word.animate([{opacity:0,translate:'0 .8em',clipPath:'inset(0 0 100% 0)'},{opacity:1,translate:'none',clipPath:'inset(-15%)'}],{duration:780,delay:i*85,easing:'cubic-bezier(.16,.84,.22,1)',fill:'backwards'}));continue}
  const card=el.matches('.world'),link=el.matches('.link');
  const from=el.matches('.story p')?'0 22px':link?'-48px 12px':card?'0 56px':'0 34px';
  el.animate([{opacity:0,translate:from,scale:card?'.94':'1'},{opacity:1,translate:'0 0',scale:'1'}],{duration:card?820:690,delay,easing:'cubic-bezier(.16,.8,.23,1)',fill:'backwards'});
  delay=Math.min(255,delay+65);
 }
},{threshold:0});
document.querySelectorAll('.section,.num,h2,.story p,#world .copy,.world,.link,.music,footer').forEach(el=>observer.observe(el));
reduce.onchange=()=>{if(reduce.matches){for(const anim of document.getAnimations())if(anim.effect?.target?.closest('main')&&!anim.animationName)anim.cancel()}else schedule()};
})();
(()=>{
const song=audio,meta=status,ring=play,panel=document.querySelector('.music'),canvas=panel.querySelector('canvas'),g=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let ac,analyser,raf=0,visible=false;
function connect(){
 if(!window.AudioContext||!g)return;
 try{
  if(!ac){ac=new AudioContext();analyser=ac.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.78;
   const source=ac.createMediaElementSource(song);source.connect(ac.destination);source.connect(analyser)}
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch{analyser=null}
}
const levels=new Uint8Array(512),bins=Array.from({length:36},(_,i)=>{const start=Math.floor(2**(i/4.5));return [start,Math.max(start+1,Math.floor(2**((i+1)/4.5)))]});
function draw(){
 raf=0;if(!visible||document.hidden||reduce.matches)return;
 const active=!song.paused&&analyser;
 if(active)analyser.getByteFrequencyData(levels);
 g.clearRect(0,0,360,84);g.fillStyle='#efefef';
 for(let i=0;i<36;i++){
  const [start,end]=bins[i];
  let v=0;if(active)for(let j=start;j<end;j++)v=Math.max(v,levels[j]/255);
  const h=4+76*v*v;g.globalAlpha=.32+v*.68;g.fillRect(i*10+2,42-h/2,5,h);
 }
 if(active)raf=requestAnimationFrame(draw);
}
function update(){
 const progress=song.duration?song.currentTime/song.duration:0;
 ring.style.setProperty('--played',progress*100+'%');
 const label=(song.paused?'paused':'playing')+' · '+Math.round(song.volume*100)+'%';
 if(!song.error&&meta.textContent!==label)meta.textContent=label;
 if(g&&!raf&&visible&&!document.hidden&&!reduce.matches)draw();
}
for(const btn of [entryButtons[0],ring,sound])btn.addEventListener('click',connect,{capture:true});
for(const type of ['timeupdate','play','playing','pause','volumechange','loadedmetadata'])song.addEventListener(type,update);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible&&raf){cancelAnimationFrame(raf);raf=0}update()}).observe(panel);
else visible=true;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else update()});
reduce.addEventListener('change',()=>{if(reduce.matches&&raf){cancelAnimationFrame(raf);raf=0}update()});update();
})()
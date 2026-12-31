'use strict';

const main=document.querySelector('main');
const title=document.title;
const detailURL=project=>'#work/'+project.id;
const outside=(href,copy,cls='')=>`<a class="${cls}" href="${href}" target="_blank" rel="noopener">${copy}</a>`;
const clamp=n=>Math.min(1,Math.max(0,n));
const ease=n=>clamp(n)**2*(3-2*clamp(n));
const number=n=>String(n).padStart(2,'0');
const motionQuery=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:580px)');
let controller,page,overview,returnPosition=0,group='All';

function footer(){
 return `<footer><a href="#home">© Egor Verkhovykh</a>
  <a href="#home">Back to top</a>${outside(github+'gdfaler','github.com/gdfaler')}</footer>`;
}
function plate(){
 return `<div class="runway">
  <div class="stage">
   <section class="opening" aria-label="Introduction">
    <canvas class="sculpture" aria-hidden="true"></canvas>
    <div class="identity">
     <p class="role">Software developer <span>BMSTU, IU5</span></p>
     <h1 aria-label="Egor Verkhovykh"><span>Egor</span> <span>Verkhovykh</span></h1>
     <div class="profile"><p>I build Mac apps and tools for fellow students.</p>
      <a href="#projects" class="pill">View projects</a>
     </div>
    </div>
    <div class="basement">
     <div class="motion-wrap"><button class="motion" aria-label="Pause animation"></button><span>Drag to rotate</span></div>
     <a class="scroll-link" href="#story">Scroll to explore</a>
     <time class="local" aria-label="Moscow time"></time>
    </div>
   </section>
   <section class="interlude" id="story" aria-label="How HWMonitor started">
    <div class="aside-label">How HWMonitor started</div>
    <h2>My MacBook has no fan.</h2>
    <p>At 100 °C, it’s still very quiet. HWMonitor shows which apps are keeping it busy.</p>
    <a href="#projects" class="text-link">Selected work</a>
   </section>
   <section class="work" id="projects" aria-label="Selected projects">
    <div class="work-head">
     <div class="filters" role="group" aria-label="Filter projects">${['All','macOS','AI & backend'].map(name=>`<button data-filter="${name}">${name==='All'?'All projects':name}</button>`).join('')}</div>
     <div class="steps"><button class="prev" aria-label="Previous project">Prev</button>
      <span class="place"></span><button class="next" aria-label="Next project">Next</button></div>
    </div>
    <div class="exhibit">
     <div class="annotation" id="project-copy">
      <svg class="trace" viewBox="0 0 108 48" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true"><path/><path/><path/></svg>
      <div class="captions"></div>
      <a class="pill project-link">View project</a>
     </div>
     <div class="showcase"><div class="screens"></div><div class="hints"></div></div>
    </div>
    <div class="directory" role="group" aria-label="Project list"></div>
   </section>
  </div>
 </div>
 <section class="bio" id="about" aria-labelledby="about-title">
   <h2 id="about-title">About</h2>
   <div class="bio-body">
    <figure class="bio-quote">
     <blockquote class="bio-lead">“Anyone can cook”</blockquote>
     <figcaption><cite>Ratatouille</cite>, 2007</figcaption>
    </figure>
    <div class="bio-intro">
     <p>Heya, I’m Egor. Just out here existing and trying to leave my mark on history.</p>
     <p>I know a bit of Swift, C++ and Python. Still working on the history part :P</p>
    </div>
    ${outside(github+'gdfaler',icon('github',18)+'GitHub profile','pill')}
   </div>
   <section class="bio-events" aria-labelledby="team-title">
    <h3 id="team-title">My role in team projects</h3>
    <ul class="team-list">
     <li>
      <a href="#work/bmstu" class="team-name">Burmalstu<span aria-hidden="true">→</span></a>
      <p>I connected the AI assistant to class schedules, library search and the study planner.</p>
     </li>
     <li>
      ${outside(github+'AndrewStrizhevskiy/vpotoke-case3-tips','VPOTOKE<span aria-hidden="true">↗</span>','team-name')}
      <p>I built the tipping API with FastAPI and PostgreSQL, then tested how it handled simultaneous payments.</p>
     </li>
     <li>
      ${outside(github+'AndrewStrizhevskiy/detective-board','Detective Board<span aria-hidden="true">↗</span>','team-name')}
      <p>I made large boards smoother to navigate and tested whether the model could identify the culprit.</p>
     </li>
    </ul>
   </section>
   <section class="bio-events" aria-labelledby="competitions-title">
    <h3 id="competitions-title">Case competitions</h3>
    <ul>
     <li>
      <div>Volga.TOP<p>Special recognition from T-Bank</p></div>
      <span class="event-date"><time datetime="2026-12-09">9</time>–<time datetime="2026-12-11">11 Dec 2026</time></span>
     </li>
     <li>
      <div>VPOTOKE<p>3rd place</p></div>
      <time class="event-date" datetime="2026-11-09">9 Nov 2026</time>
     </li>
    </ul>
   </section>
   <section class="bio-events" aria-labelledby="conferences-title">
    <div><h3 id="conferences-title">Conferences</h3><p>Participant</p></div>
    <ul>
     <li>
      <div>IEEE PIERE 2026<p>4th International Conference on Problems of Informatics, Electronics and Radio Engineering</p></div>
      <span class="event-date"><time datetime="2026-11-20">20</time>–<time datetime="2026-11-23">23 Nov 2026</time></span>
     </li>
     <li>
      <div>Technological Sovereignty and a Just Energy Transition</div>
      <time class="event-date" datetime="2026-11-17">17 Nov 2026</time>
     </li>
     <li>
      <div>Russian Engineer — IIASU’26<p>Artificial Intelligence in Automated Control and Data Processing Systems</p></div>
      <time class="event-date" datetime="2026-10-28">28 Oct 2026</time>
     </li>
    </ul>
   </section>
 </section>${footer()}`;
}
function article(p){
 const repo=github+p.repo;
 const next=projects[(projects.indexOf(p)+1)%projects.length];
 return `<article class="case">
  <a href="#projects" class="text-link">All projects</a>
  <h1>${p.name}</h1>
  <div class="case-overview">
   <div class="copy">
    <p class="lead">${p.description}</p>
    <p class="stack">${p.stack.join(' · ')}</p>
    ${p.role?`<div class="case-role"><h2>My role</h2><p>${p.role}</p></div>`:''}
    <div class="links">${outside(repo,icon('github',17)+'View source','pill')}${p.release?outside(repo+'/releases/latest','Download for Mac','text-link'):''}</div>
   </div>
   <div class="case-demo"><div class="specimen"></div><p>${demoHint(p)}</p></div>
  </div>
  <div class="notes">
   <div class="credit"><h3>${p.section || 'Features'}</h3><ol>${p.flow.map(x=>`<li>${x}</li>`).join('')}</ol></div>
   <div><h2>${p.question}</h2><p>${p.answer}</p><p>${p.evidence}</p>${outside(repo+'/'+p.link,p.label,'text-link')}</div>
  </div>
  <a class="following" href="${detailURL(next)}"><span>Next project</span><strong>${next.name}</strong></a></article>${footer()}`;
}

function mountOverview(signal){
 const find=selector=>main.querySelector(selector);
 const runway=find('.runway'),opening=find('.opening');
 const bio=find('#about'),header=document.querySelector('header');
 const statement=find('.interlude');
 const work=find('.work'),list=find('.directory');
 const filters=work.querySelectorAll('[data-filter]');
 const draw=startSculpture(find('canvas'),signal);
 const clock=find('.local');
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit',second:'2-digit'});
 const tick=()=>clock.textContent=fmt.format(new Date())+' MSK';
 tick();
 const interval=setInterval(tick,1000);
 let visible=[], stride=0, frame=0, end=0, height=0, direct=null,lastReveal=-1;
 const reel=projectReel(work,signal);
 const first=2;

 function changeList(){
   visible=projects.filter(p=>group==='All'||group===p.group);
   filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===group)));
   list.innerHTML=visible.map(p=>`<button aria-controls="project-copy" aria-label="${p.name}"><i></i><span>${p.name}</span></button>`).join('');
   Array.from(list.children).forEach((button,i)=>button.onclick=()=>choose(i));
   reel.reset(visible);
 }
 function setSpace(){
   end=stride*Math.round((first+visible.length-1+.38)*100)/100;
   runway.style.setProperty('--space',end+'px');
 }
 function measure(){
   const y=window.scrollY,was=stride,oldEnd=end;
   const pinned=motionQuery.matches;
   runway.classList.toggle('pinned',pinned);
   height=pinned?opening.offsetHeight:window.innerHeight;
   stride=pinned?Math.round(height*.95):0;
   setSpace();
   if(was&&stride&&was!==stride){
     window.scrollTo({top:y>oldEnd?end+y-oldEnd:y*stride/was,behavior:'instant'});
   }
   update();
 }
 // Follow the native scroll position, then finish a partial reveal when
 // the gesture ends. Only the visuals settle, never the scrollbar.
 let scene=0,sceneFrame=0,idle=0;
 function cancelScene(){
   clearTimeout(idle);cancelAnimationFrame(sceneFrame);
   idle=sceneFrame=0;
 }
 function paintIntro(t){
   scene=t;
   const out=ease(t/.77);
   const reading=ease((t-.52)/.32)*(1-ease((t-1.40)/.33));
   const reveal=ease((t-1.5)/.42);
   opening.inert=out>.8;
   statement.inert=reading<.4;
   const inactive=reveal<.8||window.scrollY>end+height*.79;
   if(inactive&&!work.inert)reel.pause();
   work.inert=inactive;
   opening.style.setProperty('--leave',out);
   statement.style.setProperty('--reading',reading);
   statement.style.setProperty('--details',ease((t-.74)/.36));
   if(lastReveal!==reveal){
     const edge=[];
     for(let i=0;i<=42;i++){
       const x=i/42;
       const y=(1-reveal)*100+Math.sin(reveal*Math.PI)*Math.sin(7*x-4*reveal)*9;
       edge.push((x*100).toFixed(2)+'% '+y.toFixed(2)+'%');
     }
     work.style.setProperty('--sweep',reveal===1?'none':'polygon(0 100%,'+edge.join(',')+',100% 100%)');
     lastReveal=reveal;
   }
   draw(reveal===1?2:ease(t/1.07));
   opening.style.setProperty('--form',ease(t/.98));
 }
 function syncIntro(t){
   cancelScene();
   const stop=t<.48?0:t<1.71?1.16:first;
   function follow(goal){
     const diff=goal-scene;
     const close=Math.abs(diff)<.003;
     paintIntro(close?goal:scene+diff*.29);
     if(!close)sceneFrame=requestAnimationFrame(()=>follow(goal));
   }
   if(t>=1.92||t===0||direct!==null||Math.abs(scene-t)>.76)paintIntro(t);
   else follow(t);
   if(t>0&&t<1.92&&(t<1.1||t>1.4)){
     idle=setTimeout(()=>{cancelAnimationFrame(sceneFrame);follow(stop)},165);
   }
 }
 function update(){
   const y=Math.max(0,window.scrollY);
   header.classList.toggle('over-bio',y>=end&&bio.getBoundingClientRect().top<=1);
   if(!stride){
     cancelScene();
     opening.inert=statement.inert=work.inert=false;
     opening.style.removeProperty('--leave');
     opening.style.removeProperty('--form');
     reel.show(direct??Math.max(0,reel.index),false);
     direct=null;
     draw(y>opening.offsetHeight?2:0);
     return;
   }
   const t=y/stride;
   syncIntro(t);
   const reached=t>=1.52&&y<end+height;
   if(!reached)reel.clear();
   else if(direct!==null)reel.show(direct,true);
   else reel.track(Math.max(0,Math.min(visible.length-1,t-first)));
   direct=null;
 }
 function jump(top){
   window.scrollTo({top,behavior:'instant'});
   update();
 }
 function choose(index){
   const i=(index+visible.length)%visible.length;
   direct=i;
   if(stride)jump((first+i)*stride);
   else update();
 }
 function navigate(hash){
   if((hash==='home'||hash==='story')&&group!=='All'){
     group='All';changeList();setSpace();
   }
   if(hash==='about')jump(bio.getBoundingClientRect().top+window.scrollY);
   else if(hash==='story'||hash==='projects'){
     const target=hash==='story'?statement:work;
     if(hash==='projects')direct=0;
     jump(stride?(hash==='story'?1.36:first)*stride:target.getBoundingClientRect().top+window.scrollY);
   }else jump(0);
 }
 filters.forEach(b=>b.onclick=()=>{
   if(group===b.dataset.filter)return;
   group=b.dataset.filter;changeList();setSpace();choose(0);
 });
 work.querySelector('.prev').onclick=()=>choose(reel.index-1);
 work.querySelector('.next').onclick=()=>choose(reel.index+1);
 function queue(){
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;update()});
 }
 window.addEventListener('resize',measure,{signal});
 window.addEventListener('scroll',queue,{passive:true,signal});
 motionQuery.addEventListener('change',measure,{signal});
 signal.addEventListener('abort',()=>{
   header.classList.remove('over-bio');
   cancelScene();cancelAnimationFrame(frame);clearInterval(interval);
 },{once:true});
 changeList();measure();
 function restore(id){
   const i=visible.findIndex(p=>p.id===id);
   if(i<0)return navigate('projects');
   choose(i);
   if(!stride)jump(work.getBoundingClientRect().top+window.scrollY);
 }
 return {navigate,jump,restore};
}

function route(){
 const hash=location.hash.slice(1);
 if(hash==='content'){main.focus();return}
 const p=projects.find(p=>hash==='work/'+p.id);
 const next=p?.id||'index';
 const old=page;
 if(old!==next){
   if(old==='index')returnPosition=window.scrollY;
   controller?.abort();
   controller=new AbortController();
   main.innerHTML=p?article(p):plate();
   if(p)mountDesktop(main.querySelector('.specimen'),p,controller.signal);
   else overview=mountOverview(controller.signal);
   page=next;
   if(old)main.focus({preventScroll:true});
 }
 document.title=p?p.name+' — Egor Verkhovykh':title;
 if(p)window.scrollTo({top:0,behavior:'instant'});
 else if(old&&old!=='index'&&hash==='projects')overview.restore(old);
 else if(old&&old!=='index'&&hash===''&&returnPosition)overview.jump(returnPosition);
 else overview.navigate(hash);
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
document.addEventListener('click',event=>{
 if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||event.button!==0)return;
 const link=event.target.closest('a[href^="#"]');
 if(!link||link.hash==='#content')return;
 event.preventDefault();
 if(location.hash!==link.hash)history.pushState(null,'',link.hash);
 route();
});
window.addEventListener('popstate',route);
route();

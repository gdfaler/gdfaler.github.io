'use strict';
const timeLabel=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds)%60).padStart(2,'0');
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const keyButton=(key,title,symbol=key)=>`<button aria-label="${title}" class="${key}" title="${title}">${icon(symbol)}</button>`;
const lights='<span class="ev-lights" aria-hidden="true"><i></i><i></i><i></i></span>';

function mountDesktop(host,project,signal,hint){
 host.innerHTML=`<div class="mac" data-open="${project.id}" role="region" aria-label="${project.name} interactive demo">
 <div class="screen"><div class="workspace"></div></div></div>`;
 const layer=host.querySelector('.workspace');
 enableLargeView(host,project,signal,hint||host.closest('.case-demo'));
 const demo={island,monitor,torrent,clip}[project.id];
 if(demo){
   const pause=demo(layer,signal);
   if(pause){
     const observer=new IntersectionObserver(entries=>{
       if(!entries.at(-1).isIntersecting&&!host.querySelector('dialog[open]'))pause();
     });
     observer.observe(host);
     signal.addEventListener('abort',()=>observer.disconnect());
   }
   return pause;
 }
 window.mountLab(layer,project.id,signal);
}
function demoHint(project){
 return `<span>${project.hint}</span><button type="button" class="ev-expand" title="Enlarge demo" aria-label="Enlarge ${project.name} demo">${icon('full',16)}</button>`;
}
// Move the running instance to the top layer so the current chat, selection
// and playback position are preserved. A closed dialog never owns a demo.
function enableLargeView(host,project,signal,hint){
 const button=hint.querySelector('.ev-expand');
 const app=host.querySelector('.mac');
 const modal=document.createElement('dialog');
 modal.className='ev-stage';
 modal.setAttribute('aria-label',project.name+' demo');
 modal.innerHTML=`<div class="ev-tools"><strong>${project.name}</strong>
   <button class="ev-zoom" aria-pressed="false">Zoom in</button>
   ${keyButton('ev-close','Close demo','close')}</div>
   <div class="ev-frame"></div><div class="ev-help">${project.hint}</div>`;
 host.append(modal);
 const frame=modal.querySelector('.ev-frame'),zoom=modal.querySelector('.ev-zoom');
 function transfer(parent){
   const video=app.querySelector('video'),playing=video&&!video.paused;
   app.classList.add('ev-initialized');
   if(parent.moveBefore)parent.moveBefore(app,null);
   else{
     parent.append(app);
     if(playing)video.play().catch(()=>{});
   }
 }
 function magnify(large){
   frame.classList.toggle('ev-closer',large);
   zoom.setAttribute('aria-pressed',large);
   zoom.textContent=large?'Zoom out':'Zoom in';
   frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;
 }
 zoom.onclick=()=>magnify(!frame.classList.contains('ev-closer'));
 button.onclick=()=>{
   host.style.aspectRatio=app.offsetWidth+'/'+app.offsetHeight;
   modal.showModal();transfer(frame);
   magnify(false);
 };
 modal.querySelector('.ev-close').onclick=()=>modal.close();
 modal.onclick=e=>{if(e.target===modal){
   const r=modal.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
 }};
 modal.onclose=()=>{
   if(signal.aborted)return;
   transfer(host);host.style.removeProperty('aspect-ratio');
   button.focus({preventScroll:true});
 };
 signal.addEventListener('abort',()=>{if(modal.open)modal.close()});
}

function menuBar(tool=''){
 return `<div class="ev-bar">${icon('apple')}<b>Finder</b>${tool?' File ':''}<span></span>${tool}${icon('wifi')}<time></time></div>`;
}
function macClock(root,signal,extra){
 function tick(){
   const now=new Date();
   const time=now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
   root.querySelector('.ev-bar time').textContent=time;
   extra?.(time,now);
 }
 tick();
 const id=setInterval(tick,10000);
 signal.addEventListener('abort',()=>clearInterval(id));
}
function island(root,signal){
 const waves='<span class="di-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
 const find=s=>root.querySelector(s);
 root.innerHTML=menuBar()+`
 <div class="di">
   <button class="di-toggle" aria-label="Collapse island" aria-expanded="true">
    <span class="di-mini"><i class="di-cover"></i>${waves}</span>
    <span class="di-wait">${icon('timer')}<b></b></span>
   </button>
   <div class="di-body">
    <div class="di-playing">
     <div class="di-source">Music</div>
     <div class="di-line"><i class="di-cover"></i><div><b>Afterglow</b><span>Alpine Sessions</span></div>
      <button class="di-out" aria-label="Choose audio output">${waves}</button>
     </div>
     <div class="di-time"><span>0:00</span><input type="range" min="0" max="15" value="0" step=".01" aria-label="Track position"><span>−0:15</span></div>
     <div class="di-controls">${keyButton('di-back','Previous track','next')}${keyButton('di-play','Play music','play')}${keyButton('di-next','Next track','next')}</div>
    </div>
    <div class="di-pick" hidden>
      <button class="di-return">‹ &nbsp; Sound output</button>
      <button aria-pressed="true">${icon('sound')}MacBook Air Speakers${icon('check')}</button>
      <button aria-pressed="false">${icon('sound')}AirPods Pro${icon('check')}</button>
      <small>Preview only · Your Mac’s output stays the same.</small>
    </div>
    <div class="di-clock" hidden><b></b><div></div></div>
    <div class="di-preset">${icon('timer')}${[1,5,10,15,25,45].map(n=>`<button aria-label="Start ${n} minute timer" data-min="${n}">${n}</button>`).join('')}min</div>
    <div class="di-running" hidden>${icon('timer')}<b></b><button class="di-more">+1 min</button>${keyButton('di-pause','Pause timer','pause')}${keyButton('di-cancel','Cancel timer','close')}</div>
   </div>
 </div>
 <button class="di-bubble" hidden aria-label="Switch activity"></button>`;
 const panel=find('.di'),body=find('.di-body'),toggle=find('.di-toggle'),bubble=find('.di-bubble');
 // A visual timeline keeps the demo silent, including after a track change.
 const range=find('.di-time input'), duration=Number(range.max);
 let playback=null,started=0;
 let track=0,open=true,clock=false,picking=false,deadline=0,remaining=0,ticker,hover,manual=false;
 macClock(root,signal,(time,date)=>{
   find('.di-clock b').textContent=time;
   find('.di-clock div').innerHTML=date.toLocaleDateString('en-GB',{weekday:'long'})+'<span>'+date.toLocaleDateString('en-GB',{day:'numeric',month:'long'})+'</span>';
 });
 function controls(button,paused,kind){
   button.innerHTML=icon(paused?'play':'pause');
   button.setAttribute('aria-label',button.title=(paused?'Play ':'Pause ')+kind);
 }
 function seek(position){
   started=performance.now()-position*1000;
   progress(position);
 }
 function progress(position){
   range.value=position;
   range.style.setProperty('--done',100*position/duration+'%');
   range.previousElementSibling.textContent=timeLabel(position);
   range.nextElementSibling.textContent='−'+timeLabel(Math.ceil(duration-position));
 }
 function render(){
   const running=Boolean(deadline||remaining);
   if(!running)clock=false;
   panel.classList.toggle('di-shut',!open);
   panel.classList.toggle('di-alt',clock);
   body.inert=!open;
   toggle.setAttribute('aria-expanded',open);
   toggle.setAttribute('aria-label',open?'Collapse island':'Expand island');
   find('.di-playing').hidden=picking||clock;
   find('.di-pick').hidden=!picking;
   find('.di-clock').hidden=!clock;
   find('.di-preset').hidden=running;
   find('.di-running').hidden=!running;
   bubble.hidden=open||!running;
   bubble.innerHTML=clock?'<i class="di-cover"></i>':icon('timer');
   controls(find('.di-pause'),!deadline,'timer');
   tick();
 }
 function tick(){
   const seconds=deadline?Math.max(0,Math.ceil((deadline-Date.now())/1000)):Math.ceil(remaining/1000);
   const timer=remaining===1?'Done':timeLabel(seconds);
   find('.di-running b').textContent=find('.di-wait b').textContent=timer;
   if(deadline&&!seconds){
     clearInterval(ticker);deadline=0;remaining=1;open=true;picking=false;clock=true;
     render();
     find('.di-running b').textContent='Done';
     find('.di-pause').hidden=true;
   }
 }
 function setOpen(value){
   open=value;picking=false;render();
 }
 toggle.onclick=()=>{clearTimeout(hover);manual=true;setOpen(!open)};
 panel.onpointerenter=e=>{
   if(!open&&!manual&&e.pointerType==='mouse')hover=setTimeout(()=>setOpen(true),230);
 };
 panel.onpointerleave=()=>{manual=false;clearTimeout(hover)};
 root.onclick=e=>{if(!e.target.closest('.di,.di-bubble'))setOpen(false)};
 bubble.onclick=()=>{clock=!clock;render()};
 function skip(){
   track=1-track;root.classList.toggle('di-second',!!track);
   find('.di-line b').textContent=track?'Northbound':'Afterglow';
   find('.di-line div span').textContent=track?'Fjord Sessions':'Alpine Sessions';
   seek(0);
 }
 function stop(){
   clearInterval(playback);playback=null;
   root.classList.remove('di-live');
   controls(find('.di-play'),true,'music');
 }
 find('.di-back').onclick=find('.di-next').onclick=skip;
 find('.di-play').onclick=()=>{
   if(playback!==null)return stop();
   seek(Number(range.value));
   root.classList.add('di-live');
   controls(find('.di-play'),false,'music');
   playback=setInterval(()=>{
     const position=(performance.now()-started)/1000;
     if(position>=duration)skip();
     else progress(position);
   },100);
 };
 range.oninput=()=>seek(Number(range.value));
 find('.di-out').onclick=()=>{picking=true;render()};
 find('.di-return').onclick=()=>{picking=false;render()};
 const outputs=root.querySelectorAll('.di-pick [aria-pressed]');
 outputs.forEach((button,i)=>button.onclick=()=>{
   outputs.forEach(b=>b.setAttribute('aria-pressed',b===button));
   find('.di-source').textContent='Music  ·  '+(i?'AirPods Pro':'MacBook Air Speakers');
   picking=false;render();
 });
 find('.di-preset').onclick=e=>{
   if(!e.target.dataset.min)return;
   deadline=Date.now()+60000*Number(e.target.dataset.min);
   ticker=setInterval(tick,300);render();
 };
 find('.di-pause').onclick=()=>{
   if(deadline){remaining=Math.max(1,deadline-Date.now());deadline=0}
   else {deadline=Date.now()+remaining;remaining=0}
   render();
 };
 find('.di-more').onclick=()=>{
   if(remaining===1){deadline=Date.now();remaining=0;find('.di-pause').hidden=false;ticker=setInterval(tick,300)}
   if(deadline)deadline+=60000;else remaining+=60000;
   tick();render();
 };
 find('.di-cancel').onclick=()=>{
   clearInterval(ticker);deadline=remaining=0;find('.di-pause').hidden=false;render();
 };
 render();
 signal.addEventListener('abort',()=>{
   stop();clearInterval(ticker);clearTimeout(hover);
 });
 return stop;
}

// The film is real. The piece cache and the delay on a cold seek are local.
function torrent(root,signal){
 const get=s=>root.querySelector(s);
 const skip=dir=>`<button class="tp-skip" aria-label="${dir<0?'Back':'Forward'} 10 seconds" data-dir="${dir}">${icon('reset')}<b>10</b></button>`;
 root.innerHTML=`<div class="tp" tabindex="0" aria-label="Orbit video player">
   <video muted playsinline preload="none" poster="assets/orbit.jpg" src="assets/orbit.mp4"></video>
   <div class="tp-title">${lights}<span>Orbit.mp4</span><small>Stream preview</small></div>
   <div class="tp-info" hidden role="status"></div>
   <div class="tp-glass">
    <div class="tp-scrub"><time>0:00</time><div class="tp-track">
      <div class="tp-pieces" aria-hidden="true"></div><i></i>
      <input aria-label="Video position" type="range" min="0" max="20" step=".05" value="0">
    </div><time>0:20</time></div>
    <div class="tp-tools">
     <button class="tp-size" aria-expanded="true" aria-label="Show fewer controls"><svg viewBox="0 0 24 24" class="ic"><path d="m5 9 7 7 7-7" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" fill="none"/></svg></button>
     ${skip(-1)}${keyButton('tp-play','Play film','play')}${skip(1)}
     <button class="tp-full" type="button" disabled aria-label="Full screen" title="Full screen is disabled in this demo">${icon('full')}</button>
    </div>
   </div></div>`;
 const panel=get('.tp'),video=get('video'),range=get('input'),track=get('.tp-track'),toggle=get('.tp-play'),info=get('.tp-info');
 const size=get('.tp-size'),strip=get('.tp-pieces');
 const count=80, duration=20,cache=new Uint8Array(count);
 cache.fill(1,0,15);
 strip.innerHTML='<i></i>'.repeat(count);
 let playing=false,head=0,pending=0,schedule=0,idle=0,hide;
 function piece(){return Math.min(count-1,Math.floor(count*head/duration))}
 function paintCache(){
   for(let i=0;i<count;i++)strip.children[i].className=cache[i]?'tp-ready':'';
 }
 function draw(){
   track.style.setProperty('--p',100*head/duration+'%');
   range.value=head;
   get('.tp-scrub time').textContent=timeLabel(head);
 }
 function notice(label){
   clearTimeout(hide);
   info.hidden=!label;info.textContent=label;
   if(label)hide=setTimeout(()=>info.hidden=true,1800);
 }
 function transport(){
   toggle.setAttribute('aria-label',toggle.title=playing?'Pause film':'Play film');
   toggle.innerHTML=icon(playing?'pause':'play');
 }
 function resume(){
   if(playing&&!pending)video.play().catch(error=>{
     if(error.name==='AbortError'||signal.aborted)return;
     playing=false;transport();notice('Playback unavailable in this browser.');
   });
 }
 function pause(){
   playing=false;video.pause();transport();panel.classList.remove('tp-idle');
 }
 function seek(value){
   clearTimeout(schedule);
   video.pause();
   head=Math.min(duration-.05,Math.max(0,value));draw();
   if(video.networkState===video.NETWORK_EMPTY)video.load();
   const start=piece();
   pending=cache[start]?0:start+1;
   if(pending)notice('Buffering from '+timeLabel(head)+' …');
   else notice('');
   schedule=setTimeout(()=>{
     if(pending){
       cache.fill(1,start,start+10);
       paintCache();notice('Buffer ready  ·  '+timeLabel(head));
     }
     pending=0;
     video.currentTime=head;resume();
   },pending?580:0);
 }
 function play(){
   if(playing){pause();return}
   playing=true;transport();
   if(video.ended||head>=duration)seek(0);
   else resume();
   wake();
 }
 // Fetch sequential pieces just ahead of the playhead, wrapping at the end.
 const fetchId=setInterval(()=>{
   if(!playing||pending||video.paused)return;
   const start=piece();
   for(let n=0;n<count;n++){
     const k=(start+n)%count;
     if(!cache[k]){cache[k]=1;paintCache();break}
   }
 },190);
 video.ontimeupdate=()=>{
   if(!pending&&!video.seeking&&!video.paused){head=video.currentTime;draw()}
 };
 video.onended=()=>{head=duration;draw();pause()};
 video.onerror=()=>{if(!signal.aborted){pause();notice('Could not load Orbit.mp4')}};
 function wake(){
   clearTimeout(idle);panel.classList.remove('tp-idle');
   if(playing)idle=setTimeout(()=>{if(playing)panel.classList.add('tp-idle')},3200);
 }
 panel.onpointermove=panel.onfocusin=wake;
 toggle.onclick=play;
 video.onclick=()=>{panel.focus({preventScroll:true});play()};
 range.oninput=()=>seek(+range.value);
 root.querySelectorAll('.tp-skip').forEach(btn=>btn.onclick=()=>seek(head+10*btn.dataset.dir));
 size.onclick=()=>{
   const small=panel.classList.toggle('tp-small');
   size.setAttribute('aria-expanded',!small);
   size.setAttribute('aria-label',small?'Show more controls':'Show fewer controls');
 };
 panel.onkeydown=e=>{
   if(e.target===range||e.metaKey||e.ctrlKey||e.altKey)return;
   const k=e.key.toLowerCase();
   if(k===' '&&!e.target.closest('button'))play();
   else if(k==='arrowright'||k==='arrowleft')seek(head+(e.shiftKey?30:5)*(k==='arrowright'?1:-1));
   else if(k==='e')size.click();
   else return;
   wake();e.preventDefault();
 };
 paintCache();draw();
 signal.addEventListener('abort',()=>{
   pause();clearTimeout(schedule);clearTimeout(idle);clearTimeout(hide);clearInterval(fetchId);
   video.removeAttribute('src');video.load();
 });
 return pause;
}


// Capture only pixels in the stage. Never read or replace the visitor's clipboard.
function clip(root,signal){
 const get=s=>root.querySelector(s);
 const captureIcon='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="4.4"/></svg>';
 root.innerHTML=`<div class="cs" tabindex="0" aria-label="ClipShot sample desktop">
 <canvas width="1460" height="1007" aria-label="Drag to capture part of the photo"></canvas>
 ${menuBar('<button aria-label="ClipShot menu" aria-expanded="false">'+captureIcon+'</button>')}
 <div class="cs-menu" hidden><button data-action="select">Selected Area <span>⇧⌘S</span></button><button data-action="full">Full Screen <span>⇧⌘1</span></button></div>
 <div class="cs-box"><span></span></div>
 <div class="cs-toast" hidden><canvas></canvas><span></span></div>
 <div class="cs-actions">
  <button data-action="select">${captureIcon} Select area <kbd>⇧⌘S</kbd></button>
  <button data-action="full">${icon('full')} Full screen <kbd>⇧⌘1</kbd></button>
  <button data-action="paste" hidden>Paste into Notes <kbd>⌘V</kbd></button>
 </div>
 <div class="cs-note" hidden><div>${lights}Notes <button data-action="close" aria-label="Close Notes">${icon('close')}</button></div>
   <strong>Trip ideas</strong><div class="cs-pasted"></div><small></small>
 </div></div>`;
 const panel=get('.cs'),source=get('.cs>canvas'),box=get('.cs-box'),tool=get('.ev-bar button'),menu=get('.cs-menu');
 const thumb=get('.cs-toast'),crop=get('.cs-toast canvas'),actions=get('.cs-actions'),note=get('.cs-note');
 const photo=new Image(),ctx=source.getContext('2d');
 const W=source.width,H=source.height;
 let anchor,ready=false,timer,hasClip=false,selecting=true,modeWindow=false;
 macClock(root,signal);
 function paint(){
   const ratio=Math.max(W/photo.width,H/photo.height);
   const w=photo.width*ratio,h=photo.height*ratio;
   ctx.drawImage(photo,(W-w)/2,(H-h)/2,w,h);
   ctx.fillStyle='#19191988';ctx.fillRect(0,0,W,86);
   ctx.fillStyle='#fff';ctx.font='bold 32px system-ui';
   ctx.fillText('Finder',99,56);ctx.font='32px system-ui';ctx.fillText('File',230,56);
   ctx.fillText(get('.ev-bar time').textContent,W-125,56);
 }
 photo.onload=()=>{paint();ready=true};
 photo.src='assets/fjord.webp';
 const preset=[.245,.217,.51,.477];
 function mark([x,y,w,h]){
   Object.assign(box.style,{left:x*100+'%',top:y*100+'%',width:w*100+'%',height:h*100+'%'});
   get('.cs-box span').textContent=Math.round(w*W)+' × '+Math.round(h*H);
   box.hidden=false;
 }
 mark(preset);
 function setMenu(show){menu.hidden=!show;tool.setAttribute('aria-expanded',show)}
 function hideToast(){clearTimeout(timer);thumb.hidden=true;tool.innerHTML=captureIcon}
 function clean(){
   anchor=null;box.hidden=true;actions.hidden=false;
   modeWindow=false;selecting=false;setMenu(false);hideToast();
 }
 function capture([x,y,w,h]){
   if(!ready)return;
   clean();
   paint();
   crop.width=Math.round(W*w);crop.height=Math.round(H*h);
   crop.getContext('2d').drawImage(source,Math.round(x*W),Math.round(y*H),crop.width,crop.height,0,0,crop.width,crop.height);
   thumb.hidden=false;tool.innerHTML=icon('check');
   const size=crop.width+' × '+crop.height;
   get('.cs-toast span').textContent=size;get('.cs-note small').textContent=size+' px';
   get('[data-action=paste]').hidden=false;
   actions.classList.add('cs-again');
   hasClip=true;
   timer=setTimeout(hideToast,2250);
 }
 function paste(){
   if(!hasClip)return;
   clean();
   const image=new Image();image.src=crop.toDataURL();image.alt='Pasted screenshot';
   get('.cs-pasted').replaceChildren(image);note.hidden=false;actions.hidden=true;
 }
 function point(e){
   const r=source.getBoundingClientRect();
   return [clamp((e.clientX-r.x)/r.width),clamp((e.clientY-r.y)/r.height)];
 }
 function region(e){
   const [x,y]=point(e),[a,b]=anchor;
   return [Math.min(x,a),Math.min(y,b),Math.abs(x-a),Math.abs(y-b)];
 }
 source.onpointerdown=e=>{
   if(!ready||e.button!==0||!note.hidden)return;
   if(!menu.hidden){setMenu(false);return}
   panel.focus({preventScroll:true});
   if(modeWindow){capture([0,.086,1,.914]);return}
   hideToast();anchor=point(e);selecting=true;actions.hidden=true;
   source.setPointerCapture(e.pointerId);mark(region(e));
 };
 source.onpointermove=e=>{if(anchor)mark(region(e))};
 source.onpointerup=e=>{
   if(!anchor)return;
   const r=region(e);
   if(r[2]<.012||r[3]<.012){capture(preset);return}
   capture(r);
 };
 source.onpointercancel=clean;
 tool.onclick=()=>setMenu(menu.hidden);
 function act(action){
   clean();note.hidden=true;
   if(action==='paste')paste();
   if(action==='full')capture([0,0,1,1]);
   if(action==='select'){
     selecting=true;mark(preset);actions.classList.remove('cs-again');
     get('[data-action=paste]').hidden=true;panel.focus({preventScroll:true});
   }
 }
 panel.onclick=e=>{
   const b=e.target.closest('[data-action]');
   if(b)act(b.dataset.action);
 };
 panel.onkeydown=e=>{
   if(e.key==='Escape'){act('close');return}
   if(e.target!==panel)return;
   if(e.key===' '&&selecting){modeWindow=!modeWindow;mark(modeWindow?[0,.086,1,.914]:preset)}
   else if(e.key==='Enter'&&selecting)capture(modeWindow?[0,.086,1,.914]:preset);
   else if(e.key.toLowerCase()==='v'&&e.metaKey)paste();
   else return;
   e.preventDefault();
 };
 signal.addEventListener('abort',()=>{clearTimeout(timer);photo.onload=null});
}

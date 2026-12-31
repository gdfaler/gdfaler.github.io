'use strict';

// Sample each app's signal at the same intervals for reversible transitions.
function projectTraces(){
 const icons={
   island:[[[2,24],[14,24],[18,17],[22,32],[26,11],[30,38],[34,5],[38,42],[42,8],[46,35],[50,17],[54,29],[59,22],[63,24],[75,24]],[[81,24],[92,24]],[[98,24],[105,24]]],
   monitor:[[[2,28],[17,28],[23,17],[29,28],[35,28],[42,5],[51,41],[57,22],[63,28],[76,28],[81,20],[87,28],[105,28]],[[2,10],[10,10]],[[97,10],[105,10]]],
   torrent:[[[2,16],[37,16]],[[2,31],[29,31]],[[50,5],[82,24],[50,43],[50,5]]],
   clip:[[[19,19],[19,8],[36,8]],[[51,8],[69,8],[69,20]],[[19,29],[19,40],[69,40],[69,29]]],
   bmstu:[[[43,42],[31,37],[9,36],[9,6],[32,8],[43,13]],[[43,13],[54,8],[77,6],[77,36],[55,37],[43,42]],[[43,13],[43,42]]],
   ai:[[[2,24],[22,7],[30,7],[30,41],[22,41],[2,24]],[[38,24],[53,7],[68,24],[53,41],[38,24]],[[76,7],[84,7],[104,24],[84,41],[76,41],[76,7]]]
 };
 function sample(points){
   const lengths=[0];
   points.slice(1).forEach(([x,y],i)=>lengths.push(lengths[i]+Math.hypot(x-points[i][0],y-points[i][1])));
   let j=1;
   return Array.from({length:72},(_,i)=>{
     const d=lengths.at(-1)*(i/71);
     while(lengths[j]<d)j++;
     const f=(d-lengths[j-1])/(lengths[j]-lengths[j-1]);
     return points[j].map((v,k)=>points[j-1][k]*(1-f)+v*f);
   });
 }
 return Object.fromEntries(Object.entries(icons).map(([id,paths])=>[id,paths.map(sample)]));
}

// Complementary clipping masks in a shared coordinate system keep both demos
// live during a transition, even when their windows have different aspect ratios.
function projectMasks(id,t){
 const gap=Math.sin(t*Math.PI)*.88;
 if(id==='torrent'){
   // The video becomes a crop selection, expanding out from the picture.
   function box(n){
     const x=55*(1-n),y=41*(1-n);
     return [x,y,100-45*(1-n),100-59*(1-n)];
   }
   const [l,u,r,b]=box(Math.min(1,t+gap*.022));
   const [a,c,d,e]=box(t);
   return [
    `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${l}% ${u}%,${r}% ${u}%,${r}% ${b}%,${l}% ${b}%,${l}% ${u}%,0 0)`,
    `inset(${c}% ${100-d}% ${100-e}% ${a}% round ${gap*12}px)`
   ];
 }
 // Each horizontal strip has its own leading edge. The equalizer, the load
 // graph, the open book and the token grid share the same left-to-right sweep.
 const edges=[];
 const rows=id==='island'?21:id==='monitor'?38:id==='clip'?32:10;
 for(let i=0;i<rows;i++){
   const y=i/rows;
   let offset,tilt=0;
   if(id==='island')offset=(Math.sin(i*2.34)*.56+Math.cos(i*.83)*.44)*.12;
   else if(id==='monitor'){
     offset=.16-.29*y+.05*Math.sin(i*1.66);
     tilt=.05*Math.cos(i*2.1);
   }else if(id==='clip'){
     offset=.18*Math.sin(Math.PI*y);tilt=.018*Math.cos(Math.PI*y);
   }else offset=(((i*7)%10)/9-.5)*.36;
   const x=100*(t+gap*offset);
   edges.push([x,100*y],[x+100*tilt*gap,100*(i+1)/rows]);
 }
 function side(end,sign){
   const edge=edges.map(([x,y])=>(x+gap*sign).toFixed(2)+'% '+y.toFixed(2)+'%');
   return 'polygon('+end+'% 0,'+edge.join(',')+','+end+'% 100%)';
 }
 return [side(100,1),side(0,-1)];
}
function projectReel(work,signal){
 const node=s=>work.querySelector(s);
 const screens=node('.screens'),captions=node('.captions'),hints=node('.hints');
 const counter=node('.place'),link=node('.project-link'),list=node('.directory');
 const paths=work.querySelectorAll('.trace path'),traces=projectTraces();
 const layers=new Map();
 let items=[],active=-1,pair=null,frame=0,settle=0,anchor=-1;
 function mount(i){
   if(layers.has(i))return layers.get(i);
   const p=items[i],owner=new AbortController();
   function add(parent,cls,html){
     const el=document.createElement('div');
     el.className=cls;
     el.inert=true;
     el.innerHTML=html;
     parent.append(el);
     return el;
   }
   const view=add(screens,'view','<div class="specimen"></div>');
   const demo=view.firstElementChild;
   const copy=add(captions,'caption',`<h2 aria-label="${p.name}">${[...p.name].map(c=>`<span aria-hidden="true">${c}</span>`).join('')}</h2>
    <p>${p.blurb}</p><div class="tech">${p.stack.join(' · ')}</div>`);
   const hint=add(hints,'tip',demoHint(p));
   const stop=mountDesktop(demo,p,owner.signal,hint);
   const layer={view,demo,copy,hint,stop,owner,letters:copy.querySelectorAll('h2 span'),parts:[view,copy,hint]};
   layers.set(i,layer);
   return layer;
 }
 function keep(...indices){
   for(const [i,layer] of layers)if(!indices.includes(i)){
     layer.owner.abort();
     layer.parts.forEach(el=>el.remove());
     layers.delete(i);
   }
 }
 function select(i){
   if(active===i)return;
   layers.get(active)?.stop?.();
   active=i;
   for(const [k,layer] of layers)layer.parts.forEach(el=>el.inert=k!==i);
   Array.from(list.children).forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
   link.href=detailURL(items[i]);
   link.setAttribute('aria-label','View project: '+items[i].name);
   counter.textContent=number(i+1)+' / '+number(items.length);
 }
 function mark(a,b,t){
   const src=traces[items[a].id],dest=traces[items[b].id];
   paths.forEach((path,i)=>{
     const f=ease((t-.07*i)/.86);
     const d=src[i].map(([x,y],j)=>{
       const [u,v]=dest[i][j];
       const lerp=(a,b)=>(a+f*(b-a)).toFixed(2);
       return lerp(x,u)+' '+lerp(y,v);
     });
     path.setAttribute('d','M'+d.join('L'));
   });
 }
 function move(layer,t,enter){
   const sign=enter?1:-1;
   const offset=enter?1-t:t;
   layer.demo.style.transform=`translate3d(${sign*offset*5}%,0,0) scale(${1-.075*offset})`;
   layer.letters.forEach((letter,i)=>{
     const q=ease((t-.23*i/layer.letters.length)/.77);
     letter.style.transform='translateY('+((enter?1-q:-q)*114)+'%)';
   });
   const amount=enter?1-ease((t-.40)/.60):ease(t/.47);
   layer.copy.style.setProperty('--fade',1-amount);
   layer.copy.style.setProperty('--shift',sign*amount*14+'px');
   layer.hint.style.opacity=1-amount;
 }
 function render(){
   const {a,b,p}=pair;
   const left=mount(a),right=mount(b);
   select(p<.5?a:b);
   const masks=projectMasks(items[a].id,p);
   left.view.style.clipPath=masks[0];
   right.view.style.clipPath=masks[1];
   move(left,p,false);move(right,p,true);
   mark(a,b,p);
   list.style.setProperty('--cursor',a+(b-a)*p);
 }
 function stop(){
   cancelAnimationFrame(frame);frame=0;
   clearTimeout(settle);settle=0;pair=null;
 }
 function resting(i){
   stop();
   keep(i);
   const layer=mount(i);
   select(i);
   layer.parts.forEach(el=>el.removeAttribute('style'));
   layer.demo.style.removeProperty('transform');
   layer.letters.forEach(el=>el.style.removeProperty('transform'));
   mark(i,i,0);
   list.style.setProperty('--cursor',i);
 }
 function animate(now){
   frame=0;
   const elapsed=Math.min(50,now-pair.last);
   pair.last=now;
   const distance=pair.target-pair.p;
   const step=Math.max(0,elapsed/1000);
   const speed=Math.min(step*2.9,Math.abs(distance)*(1-Math.exp(-step*15)));
   pair.p+=Math.sign(distance)*speed;
   if(Math.abs(pair.target-pair.p)<.003)pair.p=pair.target;
   if(pair.p===pair.target&&(pair.p===0||pair.p===1))return resting(pair.p===0?pair.a:pair.b);
   render();
   if(pair.p!==pair.target)frame=requestAnimationFrame(animate);
 }
 function travel(a,b,target,initial){
   if(!pair||pair.a!==a||pair.b!==b){
     stop();keep(a,b);
     pair={a,b,p:initial,target,last:0};
   }
   pair.target=target;
   if(!frame){pair.last=performance.now();frame=requestAnimationFrame(animate)}
 }
 function show(i,animateChange){
   anchor=i;
   if(!animateChange||active===-1||active===i){
     if(active!==i||pair)resting(i);
     return;
   }
   const a=Math.min(active,i),b=Math.max(active,i);
   clearTimeout(settle);
   travel(a,b,Number(i===b),Number(active===b));
 }
 function track(raw){
   if(raw===anchor)return;
   const previous=anchor;
   anchor=raw;
   const nearest=Math.round(raw);
   if(active===-1){resting(nearest);return}
   if(Math.abs(raw-active)>1.45){
     show(nearest,true);
     anchor=raw;
     return;
   }
   const a=Math.floor(raw),b=a+1;
   const target=clamp((raw-a-.23)/.54);
   clearTimeout(settle);
   if(target===0||target===1){
     if(!pair&&active===nearest)return;
     if(pair&&(pair.a===nearest||pair.b===nearest)){
       travel(pair.a,pair.b,Number(nearest===pair.b),pair.p);
     }else show(nearest,true);
     anchor=raw;
     return;
   }
   // Once the gesture ends, settle on a working demo. Never scroll the page
   // programmatically here, so the trackpad can change direction immediately.
   if(!pair&&active===nearest&&((raw>previous&&active===b)||(raw<previous&&active===a)))return;
   travel(a,b,target,active===a?0:active===b?1:target);
   settle=setTimeout(()=>{
     if(pair)travel(a,b,Number(nearest===b),pair.p);
   },155);
 }
 function clear(){
   if(active<0&&!pair)return;
   stop();keep();active=-1;anchor=-1;
   link.removeAttribute('href');
 }
 signal.addEventListener('abort',clear,{once:true});
 return {
   reset(next){clear();items=next;list.style.setProperty('--count',items.length)},
   clear,track,show,
   pause(){layers.get(active)?.stop?.()},
   get index(){return pair?pair.target>=.5?pair.b:pair.a:active}
 };
}

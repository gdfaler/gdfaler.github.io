(() => {
 'use strict';
 // Translated titles from backend/ai_context/catalog/bmstu-demo.json.
 const books=[
  [81323,'Linear Algebra','Kozak & Pilidi',2001],
  [186244,'Linear Algebra','Voevodin',2008],
  [575692,'C++ Programming','Rudakov et al.',2023],
  [219126,'C/C++ Basics, Part 2','Baryshnikova & Silantyeva',2007],
  [421579,'Applied C++','Volosatova et al.',2015]
 ];
 const send='<button type="submit" aria-label="Send question"><svg class="ic" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M12 20V4M5 11l7-7 7 7"/></svg></button>';
 const composer=placeholder=>`<form class="ev-composer"><input type="text" maxlength="160" autocomplete="off" aria-label="Question" placeholder="${placeholder}">${send}</form>`;
 function scrollBottom(el){el.scrollTop=el.scrollHeight}
 function entry(parent,text,cls){
   const item=document.createElement('div');
   item.className=cls;
   item.textContent=text;parent.append(item);
   return item;
 }
 function portal(root){
   const get=s=>root.querySelector(s);
   const mark=`<svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true"><path d="M2 10Q8 3 15 9T28 8 M2 16Q8 9 15 15T28 14 M2 22Q8 15 15 21T28 20" stroke="currentColor" stroke-width="3.2" fill="none" stroke-linecap="round"/></svg>`;
   const prompts=['When is my next class?','Plan a study session','Library: linear algebra','Library: C++'];
   const classes=[[610,705,'Calculus','Room 310'],[720,815,'Linear Algebra','Room 533'],[845,940,'Computer Science','Lab 216']];
   const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
   const eventLines=events=>events.map(([from,to,subject,place,own])=>`<div class="bm-event ${own?'bm-own':''}"><time>${fmt(from)} – ${fmt(to)}</time><strong>${subject}</strong>${own?'<button data-do="delete">Remove</button>':`<span>${place}</span>`}</div>`).join('');
   root.innerHTML=`<div class="bm">
    <div class="bm-top"><strong>${mark}Burmalstu</strong>
     <button data-do="ask" aria-pressed="true">AI Assistant</button>
     <button data-do="agenda" aria-pressed="false">Planner</button>
     <small>Demo student</small>
    </div>
    <div class="bm-assist">
     <div class="bm-title"><strong>AI Assistant</strong><span>Schedule and BMSTU Library search</span></div>
     <div class="bm-log" role="log"><div class="bm-options">${prompts.map((q,i)=>`<button data-prompt="${i}">${icon(['timer','grid','search','search'][i])}${q}</button>`).join('')}</div></div>
     <div class="bm-suggest" hidden>${['Next class','Study plan','Algebra','C++'].map((s,i)=>`<button data-prompt="${i}">${s}</button>`).join('')}</div>
     ${composer('Ask about a class, a book or a study plan')}
    </div>
    <div class="bm-plan" hidden></div></div>`;
   const log=get('.bm-log'),plan=get('.bm-plan'),assist=get('.bm-assist'),input=get('input');
   let booking;
   function view(agenda){
     get('[data-do=agenda]').setAttribute('aria-pressed',agenda);
     get('[data-do=ask]').setAttribute('aria-pressed',!agenda);
     assist.hidden=agenda;plan.hidden=!agenda;
     if(!agenda){scrollBottom(log);return}
     const events=booking?[...classes,booking].sort((a,b)=>a[0]-b[0]):classes;
     plan.innerHTML=`<div class="bm-title"><strong>Today’s schedule</strong><span>IU5 · Monday · 11:50</span></div>${eventLines(events)}
     <button class="bm-primary" data-do="plan">${booking?'Change study time':'Plan with AI'}</button>`;
   }
   function ask(question){
     if(!question.trim())return;
     input.value='';view(false);
     get('.bm-options').hidden=true;get('.bm-suggest').hidden=false;
     log.querySelectorAll('.bm-draft').forEach(el=>el.remove());
     entry(log,question,'bm-question');
     const reply=entry(log,'','bm-reply');
     const q=question.toLowerCase();
     if(/plan|stud(y|ying)|review|prepare|revision/.test(q)){
       reply.innerHTML=`<b>Review linear algebra · 45 min</b><div class="bm-draft"><span>Today at</span>
        <input type="time" aria-label="Study time" value="${fmt(booking?.[0]??960)}" required>
        <button class="bm-primary" data-do="save">Add to planner</button></div><small>Draft · Your last class ends at 15:40.</small>`;
     }else if(/library|book|algebra|c\+\+|programming|rudakov|kozak|voevodin|catalog/.test(q)){
       const tokens=q.split(/[^a-z0-9+]+/).filter(x=>x.length>2&&!['show','about','catalog','book','library','books','for','the','and','any','find','with'].includes(x));
       const matches=books.filter(row=>tokens.every(t=>row.join(' ').toLowerCase().includes(t)));
       if(!matches.length)reply.textContent='This catalog sample has titles on linear algebra and C++. Try either topic.';
       else {
         const rows=matches.map(([,name,by,year])=>`<li>${name}<small>${by} · ${year}</small></li>`).join('');
         reply.innerHTML=`<b>BMSTU Library · ${matches.length} ${matches.length===1?'result':'results'}</b><ul class="bm-books">${rows}</ul>`;
       }
     }else if(/tomorrow/.test(q))reply.textContent='The sample schedule only covers Monday. Ask for today’s classes.';
     else if(/next|class|schedule|lecture|lesson|room|today|when/.test(q)){
       reply.innerHTML=`<b>Linear Algebra starts in 10 minutes.</b>${eventLines([classes[1]])}<button class="bm-source" data-do="agenda">Source · IU5 schedule, Monday at 11:50 ↗</button>`;
     }else reply.textContent='Try “Next class”, “Study plan” or a library search for linear algebra or C++.';
     scrollBottom(log);
   }
   get('form').onsubmit=e=>{e.preventDefault();ask(input.value.trim())};
   root.onclick=e=>{
     const btn=e.target.closest('button');
     if(!btn)return;
     if(btn.hasAttribute('data-prompt'))ask(prompts[+btn.dataset.prompt]);
     switch(btn.dataset.do){
       case 'agenda':view(true);break;
       case 'ask':view(false);break;
       case 'plan':ask(prompts[1]);break;
       case 'delete':booking=null;view(true);break;
       case 'save':{
         const draft=btn.closest('.bm-draft'),start=draft.querySelector('input').valueAsNumber/60000;
         const conflict=classes.find(([a,b])=>start<b&&start+45>a);
         if(conflict||!(start>=710&&start<=1395)){
           draft.nextElementSibling.textContent=conflict?'Overlaps '+conflict[2]+'. Try 16:00.':'Choose a start time from 11:50 to 23:15.';
           scrollBottom(log);break;
         }
         booking=[start,start+45,'Review linear algebra','',true];
         draft.nextElementSibling.textContent='Added at '+fmt(start)+' · '+fmt(start+45)+' finish';
         draft.remove();view(true);break;
       }
     }
   };
 }

 // English paraphrases of examples in gdf_ai/backend/train.txt. No checkpoint
 // is distributed with the project. Keep retrieval separate from generation.
 const lessons=[
  ['Explain transformers','What is attention?','attention transformer transformers context token tokens mechanism weights','Attention gives each token a set of weights for the other tokens it can see. Those weights determine which parts of the input influence its representation. That is how a transformer uses context.'],
  ['Flask backend','How do I start a Flask server?','flask python server backend route routes api','Install Flask with pip, create app.py and define a route. A minimal example looks like this:\n\nfrom flask import Flask\napp = Flask(__name__)\n\n@app.route("/")\ndef home():\n    return "Hello"\n\napp.run()'],
  ['CPU vs GPU','How do a CPU and GPU differ?','cpu gpu vs parallel training matrix processor','A CPU handles sequential work such as program logic, files and networking. A GPU can multiply many matrix elements in parallel. That makes it particularly useful for training neural networks.'],
  ['Neural networks','What is a neural network?','network networks neural layer layers neurons input output','A neural network learns from examples. Its input layer receives the data, hidden layers find patterns, and the output layer produces an answer.'],
  ['PyTorch','What is PyTorch?','torch pytorch tensors tensor gradients cross_entropy adamw optimizer loss','PyTorch is a machine learning library. Tensors hold arrays of numbers. A model inherits from nn.Module, a loss measures prediction errors, and an optimizer such as AdamW updates the weights.'],
  ['Hello','Hello!','hello hi hey greetings','Hi! I’m ready to help. What would you like to explore?']
 ];
 function corpus(root,signal){
   const get=s=>root.querySelector(s),chats=[];
   let active=null,timer;
   root.innerHTML=`<div class="gd">
    <div class="gd-side"><strong><i>✦</i> GDF AI</strong><button class="gd-new">＋ New chat</button><small>Recent chats</small><div class="gd-recent"></div>
     <a href="https://github.com/gdfaler/gdf_ai/blob/main/backend/train.txt" target="_blank" rel="noopener">Training data ↗</a></div>
    <div class="gd-main">
     <div class="gd-label"><strong>GDF AI</strong><span>Corpus preview</span></div>
     <div class="gd-chat" role="log"></div>
     ${composer('Ask about AI, Flask or PyTorch')}
    </div></div>`;
   const history=get('.gd-recent'),log=get('.gd-chat'),input=get('input'),submit=get('[type=submit]');
   const arrow=submit.innerHTML;
   function stop(){
     clearInterval(timer);timer=null;
     submit.innerHTML=arrow;submit.setAttribute('aria-label','Send question');
   }
   function show(chat){
     stop();active=chat;log.replaceChildren();history.replaceChildren();input.value='';
     chats.forEach(item=>{
       const button=document.createElement('button');
       button.textContent=item[0].text;
       button.setAttribute('aria-pressed',item===chat);
       button.onclick=()=>show(item);
       history.append(button);
     });
     if(chat)chat.forEach(row=>entry(log,row.text,row.cls));
     else log.innerHTML=`<div class="gd-welcome"><i>✦</i><strong>How can I help you today?</strong><small>Explore examples from the training set</small>
       <div class="gd-cards">${lessons.slice(0,4).map(([title],i)=>`<button data-id="${i}"><span>${['✦','ϟ','⌘','◎'][i]}</span>${title}</button>`).join('')}</div></div>`;
     scrollBottom(log);
   }
   function ask(question){
     if(!question)return;
     stop();
     const words=new Set(question.toLowerCase().match(/[a-z_]+/g));
     let best=0,answer='I couldn’t find that in this sample. Try “attention”, “CPU vs GPU”, “Flask” or “PyTorch”.';
     for(const [,,keys,copy] of lessons){
       const score=keys.split(' ').filter(key=>words.has(key)).length;
       if(score>best){best=score;answer=copy}
     }
     if(!active){active=[];chats.unshift(active)}
     active.push({cls:'gd-user',text:question});
     show(active);
     const row={cls:'gd-reply',text:''};active.push(row);
     const text=entry(log,'',row.cls);
     const parts=answer.match(/\S+\s*/g);
     function next(){
       row.text+=reduceMotion()?parts.splice(0).join(''):parts.shift();
       text.textContent=row.text;scrollBottom(log);
       if(!parts.length)stop();
     }
     submit.innerHTML='■';submit.setAttribute('aria-label','Stop typing');
     timer=setInterval(next,39);next();
   }
   get('form').onsubmit=e=>{e.preventDefault();if(timer)stop();else ask(input.value.trim())};
   log.onclick=e=>{const btn=e.target.closest('[data-id]');if(btn)ask(lessons[+btn.dataset.id][1])};
   get('.gd-new').onclick=()=>show(null);
   signal.addEventListener('abort',stop);
   show(null);
 }
 window.mountLab=(root,id,signal)=>id==='bmstu'?portal(root):corpus(root,signal);
})();

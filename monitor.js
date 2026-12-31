'use strict';

// Browser simulation of a fanless MacBook Air compiling a project.
// The four views share one trace. No sensor or process APIs are used.
function monitor(root, signal) {
  const icons = {
    Overview: '<circle cx="12" cy="12" r="9"/><path d="m12 12 4-5M6 12h1m5-6v1m5 5h1M7 8l1 1"/>',
    CPU: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
    Processes: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M6 8h.2M6 12h.2M6 16h.2M10 8h8m-8 4h8m-8 4h5"/>',
    Cooling: '<path d="M2 6h3m5 0h12M2 12h12m5 0h3M2 18h6m5 0h9"/><circle cx="7.5" cy="6" r="2.3"/><circle cx="16.5" cy="12" r="2.3"/><circle cx="10.5" cy="18" r="2.3"/>'
  };
  const jobNames = ['swift-frontend', 'Safari', 'Finder'];
  const history = [];
  let page = 'Overview', selected = 0, minutes = 1, tick = -900;
  let auto = false, threshold = 85, above = 0, chip = 46;
  const manual = new Set();
  let limited = false;

  const pct = n => Math.round(n) + '%';
  const fixed = n => n.toFixed(1);
  const sample = () => history.at(-1);
  const isLow = i => manual.has(i) || (i === 0 && limited);
  function record() {
    // Earlier simulated builds make the 1, 5 and 15 minute plots distinct.
    const past = tick < -14;
    const load = past ? (Math.sin(tick * .073) + .8 * Math.sin(tick * .289) > .48 ? .85 : .1) : 1;
    const jitter = Math.sin(tick * .94) + Math.cos(tick * 2.62);
    const build = load * (344 + jitter * 16);
    const safari = (manual.has(1) ? 5 : 15) + 4 * Math.sin(tick * .42);
    const finder = (manual.has(2) ? 1 : 3) + Math.sin(tick * .74);
    const p = Math.max(2, (isLow(0) ? 10 : load * 85) + jitter * 5);
    const e = Math.max(3, (isLow(0) ? 63 : 16) + jitter * 6);
    chip += (39 + load * (isLow(0) ? 13 : 53) + jitter * 4 - chip) * .29;
    const gpu = 33 + .46 * (chip - 35) + Math.sin(tick * .25);
    const jobs = [build, safari, finder];
    const watts = [build * (isLow(0) ? .013 : .064), safari * .085, finder * .028];
    history.push({chip, gpu, p, e, jobs, watts, power:watts.reduce((a,b)=>a+b, 3.2)});
    if (history.length > 901) history.shift();
  }
  for (; tick <= 0; tick++) record();

  const find = selector => root.querySelector(selector);
  const nav = title => `<button type="button" data-hw-tab="${title}"><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" fill="none" stroke-linecap="round">${icons[title]}</svg>${title}</button>`;
  root.innerHTML = `<div class="hw-app">
    <div class="hw-rail" role="group" aria-label="HWMonitor views">
      <div class="hw-lights" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="hw-label">Monitor</div>${nav('Overview')}${nav('CPU')}
      <div class="hw-label">Tools</div>${nav('Processes')}${nav('Cooling')}
      <div class="hw-model"><b>MacBook Air</b>Apple M5 · 16 GB</div>
    </div>
    <div class="hw-detail">
      <div class="hw-title"><b></b><span>Simulation</span></div>
      <div class="hw-body"></div>
    </div>
  </div>`;
  const body = find('.hw-body');
  const historyControls = `<div class="hw-period"><b>History</b><div role="group" aria-label="History period">${[1,5,15].map(m=>`<button type="button" data-hw-min="${m}">${m} min</button>`).join('')}</div></div>`;
  const graph = (name,key,other='',tone='') => `<div class="hw-card hw-chart"><b>${name}</b>
    <svg data-hw-series="${key}" viewBox="0 0 200 80" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M0 1H200M0 20H200M0 40H200M0 60H200M0 79H200M50 0V80M100 0V80M150 0V80" stroke="#323232"/>
      <polyline stroke="#fafafa"/>${other ? `<polyline data-hw-series="${other}" stroke-dasharray="4 3" stroke="${tone}"/>` : ''}
    </svg></div>`;
  const tempChart = graph('Temperature','chip','gpu','#999');
  const cpuChart = graph('CPU load','p','e','#999');
  const labels = ['Chip temp','CPU','System power','Memory','GPU','Battery'];
  const clusters = (title,key,count) => `<div class="hw-card hw-cluster hw-${key}">
    <b>${title}</b><div class="hw-freq"></div>
    ${Array.from({length:count},(_,i)=>`<div class="hw-core"><span>${key.toUpperCase()}${i+1}</span><i></i><span></span></div>`).join('')}
  </div>`;
  function mount(view) {
    page = view;
    find('.hw-title b').textContent = page;
    root.querySelectorAll('[data-hw-tab]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.hwTab===page));
    switch (page) {
      case 'Overview':
        body.innerHTML = `<div class="hw-state hw-card"><i aria-hidden="true"></i><b></b><span>Passive cooling</span></div>
          <div class="hw-stats">${labels.map(label=>`<div class="hw-card"><span>${label}</span><b></b><i></i></div>`).join('')}</div>
          ${historyControls}<div class="hw-plots">${tempChart}${cpuChart}</div>`;
        break;
      case 'CPU':
        body.innerHTML = `<div class="hw-pair">${clusters('Super cores','p',4)}${clusters('Efficiency cores','e',6)}</div>
          ${historyControls}${graph('Load by cluster','p','e','#999')}`;
        break;
      case 'Processes':
        body.innerHTML = `<div class="hw-row hw-columns"><span>Process</span><span>CPU</span><span>Memory</span><span>Power</span></div>
          ${jobNames.map((name,i)=>`<button class="hw-row" data-hw-job="${i}" type="button"><span>${name}</span><span></span><span>${['2.4 GB','1.1 GB','85 MB'][i]}</span><span></span></button>`).join('')}
          <div class="hw-action"><b></b><button type="button" data-hw-action="priority"></button></div>
          ${graph('CPU · last minute','job')}`;
        break;
      case 'Cooling':
        body.innerHTML = `<div class="hw-settings hw-card">
          <div class="hw-action"><b>Auto-cooling</b><button type="button" data-hw-action="auto" role="switch" aria-label="Auto-cooling"></button></div>
          <label>Chip temperature threshold<input type="range" min="60" max="100" step="1" value="${threshold}"><b></b></label>
          <div class="hw-feedback" role="status"></div>
          </div>${graph('Chip temperature','chip')}`;
        break;
    }
    paint();
  }

  function paint() {
    const s = sample();
    if (page==='Overview') {
      const warm = s.chip>=85;
      find('.hw-state b').textContent = 'Thermal state: ' + (warm?'Moderate':'Normal');
      find('.hw-state i').textContent = warm?'!':'✓';
      find('.hw-state i').style.background = warm?'#fff':'#aaa';
      const vals=[Math.round(s.chip)+'°',pct(.4*s.p+.6*s.e),fixed(s.power)+' W','12.8 GB',pct(7+4*Math.sin(tick*.45)),'86%'];
      root.querySelectorAll('.hw-stats .hw-card').forEach((tile,i)=>{
        tile.querySelector('b').textContent=vals[i];
        tile.style.setProperty('--hw-fill',pct([100*(s.chip-20)/90,.4*s.p+.6*s.e,s.power*2,80,parseFloat(vals[4]),86][i]));
      });
    } else if(page==='CPU') {
      for(const key of ['p','e']){
        const panel=find('.hw-'+key);
        panel.querySelector('.hw-freq').textContent=fixed(Math.min(1,s[key]/80)*(key==='p'?4.5:2.9))+' GHz';
        panel.querySelectorAll('.hw-core').forEach((row,i)=>{
          const load=Math.min(100,Math.max(1,s[key]+9*Math.sin(i*2+tick)));
          row.style.setProperty('--hw-fill',pct(load));
          row.lastElementChild.textContent=pct(load);
        });
      }
    } else if(page==='Processes') {
      root.querySelectorAll('[data-hw-job]').forEach((row,i)=>{
        row.setAttribute('aria-pressed',i===selected);
        row.children[1].textContent=pct(s.jobs[i]);
        row.children[3].textContent=fixed(s.watts[i])+' W';
      });
      find('.hw-action b').textContent=jobNames[selected];
      const btn=find('[data-hw-action="priority"]');
      btn.disabled = selected===0 && limited;
      btn.textContent=btn.disabled?'Auto-cooled':manual.has(selected)?'Restore Normal Priority':'Lower Priority';
    } else {
      find('[role="switch"]').setAttribute('aria-checked',auto);
      find('label b').textContent=threshold+'°';
      const status=!auto?'Auto-cooling is off':limited?'swift-frontend · background priority':manual.has(0)?'Priority lowered manually':above?'Hot · watching swift-frontend':'Watching chip temperature';
      const message=Math.round(s.chip)+'°   ·   '+status;
      const feedback=find('.hw-feedback');
      if(feedback.textContent!==message)feedback.textContent=message;
    }
    root.querySelectorAll('[data-hw-min]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.hwMin===minutes));
    const range=(page==='CPU'||page==='Overview'?minutes:1)*60;
    const rows=history.slice(-range-1);
    for(const plot of root.querySelectorAll('.hw-chart svg')){
      for(const line of plot.querySelectorAll('polyline')){
        const k=line.dataset.hwSeries||plot.dataset.hwSeries;
        const min=k==='chip'||k==='gpu'?20:0;
        const max=k==='job'?[400,25,6][selected]:min?110:100;
        const points=[];
        for(let i=0;i<=range;i+=Math.max(1,range/150)){
          const row=rows[i];
          const v=k==='job'?row.jobs[selected]:row[k];
          points.push((200*i/range).toFixed(1)+','+(78-76*(v-min)/(max-min)).toFixed(1));
        }
        line.setAttribute('points',points.join(' '));
      }
    }
  }
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    const {hwTab,hwMin,hwJob,hwAction}=button.dataset;
    if(hwTab){mount(hwTab);return}
    if(hwMin)minutes=+hwMin;
    if(hwJob!==undefined)selected=+hwJob;
    if(hwAction==='priority'){
      if(manual.has(selected))manual.delete(selected);else manual.add(selected);
      above=0;
    }
    if(hwAction==='auto'){
      auto=!auto;
      if(!auto)limited=false;
      above=0;
    }
    paint();
  },{signal});
  root.addEventListener('input',event=>{
    if(!event.target.matches('.hw-settings input'))return;
    threshold=+event.target.value;
    above=0;
    paint();
  },{signal});
  mount('Overview');
  const timer=setInterval(()=>{
    if(document.hidden||root.closest('[inert]'))return;
    // One eligible, sustained background job. A cool reading alone does
    // not release it until the work ends or the user turns cooling off.
    above=auto && !manual.has(0) && chip>=threshold ? above+1:0;
    if(above>=2||(above && chip>=threshold+10))limited=true;
    record();
    tick++;
    paint();
  },1000);
  signal.addEventListener('abort',()=>clearInterval(timer),{once:true});
}

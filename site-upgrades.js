
(()=>{
 const {L,read,save,esc,modal,download,intercept,status,button,observe}=UpgradeKit;
 const planKey='nexus-selected-plan',plans=[['Free',0],['Pro',19],['Business',49]];
 function planDialog(){const selected=read(planKey,'Pro');const d=modal(L('Demo subscription','Учебная подписка'),'<p>'+L('Choose a workspace plan. No payment is collected.','Выберите тариф пространства. Оплата не принимается.')+'</p><div class="upgrade-list"></div>');
  const box=d.querySelector('.upgrade-list');plans.forEach(([name,price])=>{const r=document.createElement('div');r.className='upgrade-row';r.innerHTML='<div><strong>'+name+'</strong><small>$'+price+' / '+L('month','месяц')+'</small></div>';r.append(button(selected===name?L('Current plan','Текущий тариф'):L('Select','Выбрать'),()=>{save(planKey,name);d.close();if(document.querySelector('.dash-panel .panel-title'))dashboard('Billing');status(L('Demo plan saved','Тариф сохранён'))}));box.append(r)});
 }
 intercept('.price-card [data-dashboard],[data-plan-button],.dash-panel button,.nav-actions .login',b=>{if(b.matches('.nav-actions .login')){dashboard();status(L('Opened demo workspace','Открыто учебное пространство'));return}planDialog()});
 intercept('[data-action="free-plan"],[data-action="sales"]',b=>{if(b.dataset.action==='free-plan'){save(planKey,'Free');dashboard();status(L('Free demo plan selected','Выбран учебный бесплатный тариф'))}else planDialog()});
 intercept('[data-action="api"]',()=>modal(L('API reference','Справка API'),'<p>'+L('This prototype runs locally. Workspace exports use JSON. A server connection is required for an API.','Прототип работает локально. Экспорт пространства доступен в JSON. Для API требуется сервер.')+'</p><button data-export-workspace>'+L('Export workspace','Экспорт пространства')+'</button>'));
 window.addEventListener('click',e=>{if(e.target.closest('[data-export-workspace]'))download('nexus-workspace.json',JSON.stringify({threads:read('nexus-demo-threads',[]),projects:read('nexus-demo-projects',[])},null,2),'application/json')});
 intercept('[data-action="generate"]',()=>{
  const prompt=document.querySelector('.form-stack textarea')?.value||'NEXUS',selects=[...document.querySelectorAll('.form-stack select')],style=selects[0]?.selectedIndex||0,ratio=selects[1]?.selectedIndex||0;
  const dims=[[800,450],[640,640],[450,800]][ratio],d=modal(L('Visual study','Визуальный эскиз'),'<canvas class="upgrade-cover"></canvas><p class="upgrade-muted">'+L('Procedural preview based on your prompt, style and ratio.','Процедурный эскиз по запросу, стилю и пропорциям.')+'</p><button data-save-image>'+L('Download PNG','Скачать PNG')+'</button>');
  const c=d.querySelector('canvas');[c.width,c.height]=dims;const x=c.getContext('2d'),seed=[...prompt].reduce((a,b)=>a+b.charCodeAt(0),0),hue=(seed+style*75)%360;
  const g=x.createLinearGradient(0,0,c.width,c.height);g.addColorStop(0,'#11182b');g.addColorStop(1,'hsl('+hue+' 65% 48%)');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);
  for(let i=0;i<15;i++){x.beginPath();x.strokeStyle='rgba(220,245,190,'+(.12+i*.035)+')';x.lineWidth=style+1;x.ellipse(c.width/2,c.height/2,12+i*c.width/29,8+i*c.height/34,i*(.09+style*.04),0,Math.PI*2);x.stroke()}
  d.querySelector('[data-save-image]').onclick=()=>{const a=document.createElement('a');a.href=c.toDataURL();a.download='nexus-study.png';a.click()};
 });
 observe(()=>{
  const tools=document.querySelector('#thread-tools');if(tools&&!tools.dataset.upgraded){
   tools.dataset.upgraded='1';const select=tools.querySelector('select'),search=document.createElement('input');search.type='search';search.placeholder=L('Find a conversation','Поиск диалога');search.setAttribute('aria-label',search.placeholder);tools.prepend(search);
   const pins=()=>read('nexus-pinned-threads',[]),pin=button(L('Pin chat','Закрепить чат'),()=>{const id=Number(select.value),p=pins();save('nexus-pinned-threads',p.includes(id)?p.filter(x=>x!==id):[...p,id]);refresh();status(L('Pin preference saved','Закрепление сохранено'))});tools.append(pin);
   function refresh(){const q=search.value.toLowerCase(),p=pins(),threads=read('nexus-demo-threads',[]);[...select.options].forEach(o=>{const t=threads.find(x=>x.id===Number(o.value));o.hidden=!!q&&!(t?.name+' '+JSON.stringify(t?.messages||[])).toLowerCase().includes(q);o.textContent=(p.includes(Number(o.value))?'★ ':'')+(t?.name||o.value)});pin.textContent=p.includes(Number(select.value))?L('Unpin chat','Открепить чат'):L('Pin chat','Закрепить чат')}
   search.oninput=refresh;select.addEventListener('change',refresh);refresh();
  }
  const zone=document.querySelector('.upload-zone strong');if(zone&&!zone.dataset.fixed){zone.dataset.fixed='1';zone.textContent=L('Analyze TXT, CSV or Markdown','Анализ TXT, CSV или Markdown')}
  const billing=document.querySelector('.dash-panel button');if(billing&&billing.textContent.includes('Manage')&&!billing.dataset.upgraded){billing.dataset.upgraded='1';billing.addEventListener('click',planDialog)}
  const current=document.querySelector('.dash-panel .panel-title');if(current?.textContent.includes('CURRENT PLAN')||current?.textContent.includes('ТЕКУЩИЙ ТАРИФ')){const amount=current.nextElementSibling;if(amount&&!amount.dataset.plan){amount.dataset.plan='1';const chosen=read(planKey,'Pro'),price=plans.find(p=>p[0]===chosen)?.[1]||0;amount.textContent=chosen+' · $'+price+' / '+L('month','месяц')}}
  document.querySelectorAll('.side-nav [data-menu]').forEach(b=>{if(!b.title){b.title=b.dataset.menu;b.setAttribute('aria-label',b.dataset.menu)}});
 });
})();
(()=>{
 const {L,read,observe}=UpgradeKit;
 observe(()=>{
  const grid=document.querySelector('.stat-grid');if(!grid)return;
  const threads=read('nexus-demo-threads',[]),projects=read('nexus-demo-projects',[]),pins=read('nexus-pinned-threads',[]);
  const signature=JSON.stringify([threads,projects,pins]);if(grid.activitySignature===signature)return;grid.activitySignature=signature;
  const values=[threads.reduce((n,t)=>n+(t.messages||[]).length,0),threads.length,projects.length,pins.filter(id=>threads.some(t=>t.id===id)).length];
  const labels=[L('Demo messages','Учебные сообщения'),L('Saved chats','Сохранённые чаты'),L('Saved projects','Сохранённые проекты'),L('Pinned chats','Закреплённые чаты')];
  [...grid.querySelectorAll('.stat-card')].forEach((c,i)=>{c.querySelector('.stat-label').textContent=labels[i];c.querySelector('.stat-value').textContent=values[i];const trend=c.querySelector('.trend');if(trend)trend.textContent=L('On this device','На этом устройстве')});
  const chart=document.querySelector('.dash-grid .chart');if(chart){const title=chart.closest('.dash-panel').querySelector('.panel-title');title.firstElementChild.textContent=L('Local workspace activity','Активность пространства на устройстве');title.lastElementChild.textContent=L('Chats by creation day','Чаты по дню создания');
   const today=new Date();today.setHours(0,0,0,0);const counts=Array.from({length:7},(_,i)=>{const start=today.getTime()-(6-i)*86400000;return threads.filter(t=>Number(t.id)>=start&&Number(t.id)<start+86400000).length});const max=Math.max(1,...counts);
   [...chart.children].forEach((bar,i)=>{bar.style.height=Math.max(3,counts[i]/max*100)+'%';bar.title=String(counts[i]);bar.dataset.day=new Intl.DateTimeFormat(document.documentElement.lang,{weekday:'short'}).format(new Date(today.getTime()-(6-i)*86400000)).toUpperCase()});
   const activity=document.querySelector('.dash-grid .activity');if(activity){activity.replaceChildren();if(!threads.length)activity.textContent=L('No chats yet.','Чатов пока нет.');threads.slice(-4).reverse().forEach(t=>{const row=document.createElement('div');row.className='activity-row';row.innerHTML='<div class="activity-icon">✦</div><div><p data-no-translate></p><small>'+L('Saved chat','Сохранённый чат')+'</small></div>';row.querySelector('p').textContent=t.name;activity.append(row)});const label=activity.closest('.dash-panel').querySelector('.panel-title');label.firstElementChild.textContent=L('Recent activity','Недавняя активность');label.lastElementChild.textContent=''}
  }
 });
})();(()=>{
 const {L,read,observe}=UpgradeKit;
 observe(()=>{
  const panels=[...document.querySelectorAll('.dash-grid .dash-panel')],plan=panels.find(p=>p.querySelector('.panel-title')?.textContent.includes('CURRENT PLAN')||p.querySelector('.panel-title')?.textContent.includes('ТЕКУЩИЙ ТАРИФ'));
  if(!plan||plan.dataset.billingUpdated)return;plan.dataset.billingUpdated='1';
  const p=plan.querySelector('p');if(p)p.textContent=L('Demo plan. No renewal or payment.','Учебный тариф. Продления и оплаты нет.');
  const usage=panels.find(x=>x!==plan&&x.querySelector('.stat-value'));if(usage){const count=read('nexus-demo-threads',[]).reduce((n,t)=>n+(t.messages||[]).length,0);usage.querySelector('.panel-title').textContent=L('Local usage','Локальное использование');usage.querySelector('.stat-value').textContent=count+' '+L(count===1?'message':'messages',({one:'сообщение',few:'сообщения',many:'сообщений'})[new Intl.PluralRules('ru').select(count)]);const bar=usage.querySelector('[style*="height:6px"]');if(bar)bar.hidden=true;const note=usage.querySelector('p');if(note)note.textContent=L('Messages saved on this device.','Сообщения сохранены на этом устройстве.')}
 });
})();
(()=>{
 const {read,observe,L}=UpgradeKit;
 observe(()=>{
  const user=document.querySelector('.user-chip');if(!user||user.dataset.personalized)return;user.dataset.personalized='1';
  const prefs=read('nexus-demo-settings',{}),name=prefs.name?.trim()||'Alex Morgan';
  user.firstElementChild.textContent=name;user.lastElementChild.textContent=name.split(/s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  const logo=document.querySelector('.logo-word');if(logo&&prefs.workspace?.trim()){logo.textContent=prefs.workspace;logo.title=prefs.workspace}
  const usage=document.querySelector('.usage-panel');if(usage){const total=read('nexus-demo-threads',[]).reduce((n,t)=>n+t.messages.length,0);usage.innerHTML='<div class="usage-big">'+total+'</div><p>'+L('Demo messages','Учебные сообщения')+'</p><div class="upgrade-row"><span>'+L('Archived chats','Архив чатов')+'</span><b>'+read('nexus-archive',[]).length+'</b></div>'}
 })
})();

if(new URLSearchParams(location.search).get('try')==='nexus')requestAnimationFrame(()=>{dashboard('AI Chat')});

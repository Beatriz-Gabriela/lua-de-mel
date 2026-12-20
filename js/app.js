const TRIP_DATE = new Date('2026-12-29T16:35:00');
const GOAL = 16339.31;
const KEY = 'lua-de-mel-v1';
const places = [
 ['Maceió','Praia de Pajuçara','Orla, jangadas e piscinas naturais','Praia'],
 ['Maceió','Praia de Ponta Verde','Caminhada na orla e mar azul','Praia'],
 ['Maceió','Praia do Francês','Praia famosa com trechos de mar calmo e ondas','Praia'],
 ['Maceió','Praia do Gunga','Coqueiros, falésias e mirantes','Natureza'],
 ['Maceió','Ipioca','Praia tranquila e beach clubs','Praia'],
 ['Maceió','Centro histórico de Maceió','Cultura, arquitetura e história local','Cultura'],
 ['Porto de Galinhas','Piscinas Naturais de Porto de Galinhas','Passeio de jangada conforme maré','Passeio'],
 ['Porto de Galinhas','Praia de Muro Alto','Piscina natural protegida por arrecifes','Praia'],
 ['Porto de Galinhas','Praia dos Carneiros','Coqueiros e águas claras em Tamandaré','Praia'],
 ['Porto de Galinhas','Pontal de Maracaípe','Encontro do rio com o mar e pôr do sol','Natureza'],
 ['Porto de Galinhas','Vila de Porto de Galinhas','Lojas, restaurantes e vida noturna','Gastronomia'],
 ['Recife','Instituto Ricardo Brennand','Museu e jardins','Cultura'],
 ['Recife','Recife Antigo','Centro histórico, Marco Zero e cafés','Cultura'],
 ['Recife','Parque das Esculturas','Arte e vista para o mar','Passeio'],
 ['Recife','Praia de Boa Viagem','Orla urbana e quiosques','Praia'],
 ['Recife','Olinda – Centro Histórico','Casario colorido, ladeiras e mirantes','Cultura']
].map((p,i)=>({id:'p'+i,city:p[0],name:p[1],desc:p[2],kind:p[3]}));
const initial = {
 plannedBudget: GOAL,
 plannedIncomes: [{id:'plan-income-initial',description:'Entradas previstas até 23/12/2026',amount:15339.31,dueDate:'2026-12-23'}],
 transactions:[
  {id:'old-in',type:'income',amount:1000,description:'Entradas anteriores',date:'2026-11-01',historic:true},
  {id:'old-out',type:'expense',amount:1000,description:'Festa de Réveillon na praia',date:'2026-11-01',historic:true}
 ],
 plannedExpenses:[],itinerary:[],reservations:[]
};
const defaultReservations=[
 {id:'lua-default-flights',fixed:true,icon:'✈',name:'Passagens aéreas',place:'Manaus ⇄ Maceió',status:'Compradas',details:'Ida: 29/12/2026 às 16:35 · Volta: 09/01/2027 às 18:55',attachments:[]},
 {id:'lua-default-lodging',fixed:true,icon:'⌂',name:'Hospedagens',place:'Maceió · Porto de Galinhas · Recife',status:'Conferir',details:'Reservas realizadas · pagamento no destino. Incluam detalhes e valores de cada hospedagem.',attachments:[]},
 {id:'lua-default-tours',fixed:true,icon:'☼',name:'Passeios e experiências',place:'Destinos da viagem',status:'Organizar',details:'Adicionem passeios já comprados ou planejados. Valores pagos antecipadamente também podem ser lançados no Financeiro.',attachments:[]}
];
function load(){
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
 const data={...initial,...saved};
 data.reservations=Array.isArray(saved.reservations)?saved.reservations:[];
 for(const item of defaultReservations){
  if(!data.reservations.some(r=>r.id===item.id))data.reservations.unshift(structuredClone(item));
 }
 return data;
}
let state = load();
function save(){localStorage.setItem(KEY,JSON.stringify(state));renderFinance();renderTransactions();renderPlannedIncomes();renderPlannedExpenses();renderItinerary();renderReservations();scheduleCloudSave()}
function money(v){return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function localDate(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function formatDate(date){if(!date)return '';const [y,m,d]=date.split('-');return d+'/'+m+'/'+y}
function renderCountdown(){const n=Math.max(0,Math.ceil((TRIP_DATE-new Date())/86400000));document.getElementById('daysLeft').textContent=n}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.go)));
function showTab(name){document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===name));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x.id==='panel-'+name));window.scrollTo({top:0,behavior:'smooth'})}
let selectedDestination='Todos';
document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{selectedDestination=b.dataset.destination;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));renderSuggestions()}));
function renderSuggestions(){const list=document.getElementById('suggestions');const filtered=places.filter(p=>selectedDestination==='Todos'||p.city===selectedDestination);list.innerHTML=filtered.map(p=>{const added=state.itinerary.some(x=>x.id===p.id);return `<article class="suggestion"><span class="place-dot">✦</span><div class="place-info"><b>${escapeHtml(p.name)}</b><small>${escapeHtml(p.city)} · ${escapeHtml(p.kind)} · ${escapeHtml(p.desc)}</small></div><div class="place-actions"><a class="map-link" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name+' '+p.city+' Brasil')}">Mapa ↗</a><button class="add-button" data-add="${p.id}" ${added?'disabled':''} aria-label="Adicionar ${escapeHtml(p.name)}">${added?'✓':'+'}</button></div></article>`}).join('');list.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{const p=places.find(x=>x.id===b.dataset.add);if(p&&!state.itinerary.some(x=>x.id===p.id)){state.itinerary.push(p);save()}}))}
function renderItinerary(){const el=document.getElementById('myItinerary');document.getElementById('itineraryCount').textContent=state.itinerary.length+' lugares';if(!state.itinerary.length){el.className='saved-list empty-state';el.textContent='Adicionem os lugares que mais gostarem para montar o roteiro.';renderSuggestions();return}el.className='saved-list';el.innerHTML=state.itinerary.map((p,i)=>`<article class="saved-item"><span class="place-dot">${i+1}</span><div class="place-info"><b>${escapeHtml(p.name)}</b><small>${escapeHtml(p.city)} · ${escapeHtml(p.kind)}</small></div><div class="place-actions"><a class="map-link" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name+' '+p.city+' Brasil')}">Mapa ↗</a><button class="delete-button" data-remove="${p.id}" aria-label="Remover">×</button></div></article>`).join('');el.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{state.itinerary=state.itinerary.filter(x=>x.id!==b.dataset.remove);save()}));renderSuggestions()}
function totals(){const income=state.transactions.filter(t=>t.type==='income').reduce((s,t)=>s+Number(t.amount),0);const expense=state.transactions.filter(t=>t.type==='expense').reduce((s,t)=>s+Number(t.amount),0);return {income,expense,balance:income-expense}}
function renderFinance(){const t=totals(),remaining=state.plannedIncomes.reduce((s,p)=>s+Number(p.amount||0),0),goal=t.income+remaining,pct=goal>0?Math.min(100,t.income/goal*100):0,plannedExpenses=(state.plannedExpenses||[]).reduce((s,p)=>s+Number(p.amount||0),0),reserve=goal-t.expense-plannedExpenses;document.getElementById('goalValue').textContent=money(goal);document.getElementById('balanceValue').textContent=money(t.balance);document.getElementById('incomeValue').textContent=money(t.income);document.getElementById('expenseValue').textContent=money(t.expense);document.getElementById('remainingValue').textContent=money(remaining);document.getElementById('fundProgress').style.width=pct+'%';document.getElementById('fundCaption').textContent=pct.toFixed(1).replace('.',',')+'% do total previsto já recebido · '+money(remaining)+' ainda a receber';document.getElementById('reserveValue').textContent=money(reserve);document.getElementById('reserveCaption').textContent=reserve>=0?'Orçamento planejado menos '+money(t.expense)+' em despesas realizadas e '+money(plannedExpenses)+' em gastos futuros previstos.':'Os gastos futuros ultrapassam o orçamento planejado em '+money(Math.abs(reserve))+'.'}
function renderTransactions(){const el=document.getElementById('transactions');const sorted=[...state.transactions].sort((a,b)=>new Date(b.createdAt||b.date)-new Date(a.createdAt||a.date));el.innerHTML=sorted.map(t=>{const stamp=t.createdAt?new Date(t.createdAt).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):formatDate(t.date)+' · horário não registrado';return `<article class="transaction"><span class="tx-symbol ${t.type==='expense'?'expense':''}">${t.type==='income'?'↙':'↗'}</span><div class="place-info"><b>${escapeHtml(t.description)}</b><small>${stamp}${t.historic?' · Histórico':''}</small></div><span class="amount ${t.type==='expense'?'expense':''}">${t.type==='income'?'+':'−'} ${money(t.amount)}</span>${t.historic?'':'<button class="delete-button" data-tx-del="'+t.id+'" aria-label="Excluir">×</button>'}</article>`}).join('');el.querySelectorAll('[data-tx-del]').forEach(b=>b.addEventListener('click',()=>{state.transactions=state.transactions.filter(t=>t.id!==b.dataset.txDel);save()}))}
function renderPlannedExpenses(){
 const el=document.getElementById('plannedExpenses');
 const items=state.plannedExpenses||[];
 if(!items.length){el.className='planned-list empty-state';el.textContent='Nenhum gasto futuro planejado. Adicione uma previsão abaixo.';return}
 el.className='planned-list';
 el.innerHTML=items.map(p=>`<article class="planned-item" data-expense-plan-item="${p.id}"><div class="place-info"><b>${escapeHtml(p.description)}</b><small>Previsto para ${formatDate(p.dueDate)}</small></div><strong class="amount expense">${money(p.amount)}</strong><div class="planned-actions"><button class="edit-plan-button" data-expense-plan-edit="${p.id}">Editar</button><button class="receive-button" data-expense-plan-paid="${p.id}">Marcar como pago</button><button class="delete-button" data-expense-plan-del="${p.id}" aria-label="Excluir gasto previsto">×</button></div></article>`).join('');
 el.querySelectorAll('[data-expense-plan-edit]').forEach(b=>b.addEventListener('click',()=>{
  const p=items.find(x=>x.id===b.dataset.expensePlanEdit);if(!p)return;
  const item=el.querySelector('[data-expense-plan-item="'+p.id+'"]');
  item.innerHTML=`<form class="edit-plan-form"><label>Descrição<input name="description" maxlength="70" value="${escapeHtml(p.description)}" required></label><div class="edit-plan-fields"><label>Valor (R$)<input name="amount" type="number" min="0.01" step="0.01" value="${Number(p.amount).toFixed(2)}" required></label><label>Data prevista<input name="dueDate" type="date" value="${escapeHtml(p.dueDate||'')}" required></label></div><div class="planned-actions"><button class="receive-button" type="submit">Salvar</button><button class="edit-plan-button" type="button" data-expense-plan-cancel>Cancelar</button></div></form>`;
  const form=item.querySelector('form');form.addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(form),amount=Number(fd.get('amount')),description=String(fd.get('description')).trim(),dueDate=String(fd.get('dueDate'));if(!(amount>0)||!description||!dueDate)return;p.description=description;p.amount=amount;p.dueDate=dueDate;save()});
  item.querySelector('[data-expense-plan-cancel]').addEventListener('click',renderPlannedExpenses);
 }));
 el.querySelectorAll('[data-expense-plan-paid]').forEach(b=>b.addEventListener('click',()=>{
  const p=items.find(x=>x.id===b.dataset.expensePlanPaid);if(!p)return;
  state.transactions.push({id:crypto.randomUUID(),type:'expense',amount:Number(p.amount),description:p.description,date:localDate(),createdAt:new Date().toISOString(),plannedExpenseId:p.id});
  state.plannedExpenses=items.filter(x=>x.id!==p.id);save();
 }));
 el.querySelectorAll('[data-expense-plan-del]').forEach(b=>b.addEventListener('click',()=>{state.plannedExpenses=items.filter(x=>x.id!==b.dataset.expensePlanDel);save()}));
}
document.getElementById('plannedExpenseForm').addEventListener('submit',e=>{
 e.preventDefault();
 const amount=Number(document.getElementById('expensePlanAmount').value),description=document.getElementById('expensePlanDescription').value.trim(),dueDate=document.getElementById('expensePlanDate').value;
 if(!(amount>0)||!description||!dueDate)return;
 state.plannedExpenses=state.plannedExpenses||[];
 state.plannedExpenses.push({id:crypto.randomUUID(),description,amount,dueDate});
 e.target.reset();document.getElementById('expensePlanDate').value=localDate();save();
});
function renderPlannedIncomes(){const el=document.getElementById('plannedIncomes');if(!state.plannedIncomes.length){el.className='planned-list empty-state';el.textContent='Nenhuma entrada prevista. Adicione uma previsão abaixo.';return}el.className='planned-list';el.innerHTML=state.plannedIncomes.map(p=>`<article class="planned-item" data-plan-item="${p.id}"><div class="place-info"><b>${escapeHtml(p.description)}</b><small>Previsto para ${formatDate(p.dueDate)}</small></div><strong class="amount">${money(p.amount)}</strong><div class="planned-actions"><button class="edit-plan-button" data-plan-edit="${p.id}">Editar</button><button class="receive-button" data-receive="${p.id}"><span aria-hidden="true">✓</span> Recebi</button><button class="delete-button" data-plan-del="${p.id}" aria-label="Excluir previsão">×</button></div></article>`).join('');el.querySelectorAll('[data-plan-edit]').forEach(b=>b.addEventListener('click',()=>{const p=state.plannedIncomes.find(x=>x.id===b.dataset.planEdit);if(!p)return;const item=el.querySelector('[data-plan-item="'+p.id+'"]');item.innerHTML=`<form class="edit-plan-form"><label>Descrição<input name="description" maxlength="70" value="${escapeHtml(p.description)}" required></label><div class="edit-plan-fields"><label>Valor (R$)<input name="amount" type="number" min="0.01" step="0.01" value="${Number(p.amount).toFixed(2)}" required></label><label>Data prevista<input name="dueDate" type="date" value="${escapeHtml(p.dueDate||'')}" required></label></div><div class="planned-actions"><button class="receive-button" type="submit">Salvar</button><button class="edit-plan-button" type="button" data-plan-cancel>Cancelar</button></div></form>`;const form=item.querySelector('form');form.addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(form),amount=Number(fd.get('amount')),description=String(fd.get('description')).trim(),dueDate=String(fd.get('dueDate'));if(!(amount>0)||!description||!dueDate)return;p.description=description;p.amount=amount;p.dueDate=dueDate;save()});item.querySelector('[data-plan-cancel]').addEventListener('click',renderPlannedIncomes)}));el.querySelectorAll('[data-receive]').forEach(b=>b.addEventListener('click',()=>{const p=state.plannedIncomes.find(x=>x.id===b.dataset.receive);if(!p)return;state.transactions.push({id:crypto.randomUUID(),type:'income',amount:Number(p.amount),description:p.description,date:localDate(),createdAt:new Date().toISOString(),plannedIncomeId:p.id});state.plannedIncomes=state.plannedIncomes.filter(x=>x.id!==p.id);save()}));el.querySelectorAll('[data-plan-del]').forEach(b=>b.addEventListener('click',()=>{state.plannedIncomes=state.plannedIncomes.filter(x=>x.id!==b.dataset.planDel);save()}))}
document.getElementById('plannedIncomeForm').addEventListener('submit',e=>{e.preventDefault();const amount=Number(document.getElementById('planAmount').value);const description=document.getElementById('planDescription').value.trim();if(!(amount>0)||!description)return;state.plannedIncomes.push({id:crypto.randomUUID(),description,amount,dueDate:document.getElementById('planDate').value});e.target.reset();document.getElementById('planDate').value=localDate();
document.getElementById('expensePlanDate').value=localDate();save()});
document.getElementById('txDate').value=localDate();
document.getElementById('planDate').value=localDate();
document.getElementById('transactionForm').addEventListener('submit',e=>{e.preventDefault();const amount=Number(document.getElementById('txAmount').value);if(!(amount>0))return;state.transactions.push({id:crypto.randomUUID(),type:document.getElementById('txType').value,amount,description:document.getElementById('txDescription').value.trim(),date:document.getElementById('txDate').value,createdAt:new Date().toISOString()});e.target.reset();document.getElementById('txDate').value=localDate();save()});
const ATTACH_DB='lua-attachments-v1';
function openAttachmentDb(){return new Promise((resolve,reject)=>{const req=indexedDB.open(ATTACH_DB,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('files'))req.result.createObjectStore('files',{keyPath:'id'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function putAttachment(id,file){const db=await openAttachmentDb();return new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').put({id,blob:file});tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)}})}
async function readAttachment(id){const db=await openAttachmentDb();return new Promise((resolve,reject)=>{const req=db.transaction('files','readonly').objectStore('files').get(id);req.onsuccess=()=>{db.close();resolve(req.result?.blob||null)};req.onerror=()=>{db.close();reject(req.error)}})}
async function removeAttachmentFile(id){const db=await openAttachmentDb();return new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').delete(id);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)}})}
document.getElementById('reservationForm').addEventListener('submit',async e=>{e.preventDefault();const submit=e.target.querySelector('[type="submit"]');submit.disabled=true;try{const files=[...document.getElementById('resFiles').files];if(files.some(f=>f.size>10*1024*1024))throw new Error('Cada arquivo deve ter no máximo 10 MB.');const attachments=[];for(const file of files){const id=crypto.randomUUID();await putAttachment(id,file);attachments.push({id,name:file.name,type:file.type,size:file.size,kind:'file'})}const link=document.getElementById('resLink').value.trim();if(link){const parsed=new URL(link);if(!['http:','https:'].includes(parsed.protocol))throw new Error('O link deve começar com http:// ou https://.');const linkName=document.getElementById('resLinkName').value.trim()||'Abrir link';attachments.push({id:crypto.randomUUID(),name:linkName,url:parsed.href,kind:'link'});}state.reservations.push({id:crypto.randomUUID(),name:document.getElementById('resName').value.trim(),place:document.getElementById('resPlace').value.trim(),status:document.getElementById('resStatus').value,details:document.getElementById('resDetails').value.trim(),attachments});e.target.reset();save()}catch(err){alert(err.message||'Não foi possível salvar os anexos. Tente novamente.')}finally{submit.disabled=false}});
function renderReservations(){
 const el=document.getElementById('extraReservations');
 const attachmentMarkup=(attachments=[])=>attachments.map(a=>a.kind==='link'?'<a href="'+escapeHtml(a.url)+'" target="_blank" rel="noopener">↗ '+escapeHtml(a.name)+'</a>':'<a href="#" data-file-open="'+escapeHtml(a.id)+'">↓ '+escapeHtml(a.name)+'</a>').join('');
 const statuses=['Confirmada','Pendente','Cancelada','Compradas','Conferir','Organizar'];
 el.innerHTML=state.reservations.map(r=>{
  const attachments=attachmentMarkup(r.attachments||[]);
  const actions='<div class="reservation-item-actions"><button type="button" class="reservation-edit-button" data-res-edit="'+r.id+'" aria-label="Editar '+escapeHtml(r.name)+'" title="Editar reserva"><span aria-hidden="true">✎</span><span>Editar</span></button>'+(r.fixed?'':'<button type="button" class="delete-button" data-res-del="'+r.id+'" aria-label="Excluir reserva" title="Excluir reserva">×</button>')+'</div>';
  if(r.fixed)return '<article class="reservation-card reservation-item" data-res-item="'+r.id+'"><span class="reservation-icon">'+escapeHtml(r.icon||'⌂')+'</span><div class="place-info"><b>'+escapeHtml(r.name)+'</b><small>'+escapeHtml(r.place)+' · '+escapeHtml(r.status)+'</small><p>'+escapeHtml(r.details||'')+'</p>'+(attachments?'<div class="reservation-attachments">'+attachments+'</div>':'')+'</div>'+actions+'</article>';
  return '<article class="transaction reservation-item" data-res-item="'+r.id+'"><span class="tx-symbol">⌂</span><div class="place-info"><b>'+escapeHtml(r.name)+'</b><small>'+escapeHtml(r.place)+' · '+escapeHtml(r.status)+' · '+escapeHtml(r.details)+'</small>'+(attachments?'<div class="reservation-attachments">'+attachments+'</div>':'')+'</div>'+actions+'</article>';
 }).join('');
 el.querySelectorAll('[data-file-open]').forEach(a=>a.addEventListener('click',async e=>{
  e.preventDefault();
  const preview=window.open('about:blank','_blank');
  try{
   const blob=await readAttachment(a.dataset.fileOpen);
   if(blob){
    const url=URL.createObjectURL(blob);
    if(preview&&!preview.closed)preview.location.href=url;
    else{const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener';link.click()}
    setTimeout(()=>URL.revokeObjectURL(url),60000);
   }else{
    await openCloudAttachment(a.dataset.fileOpen,preview);
   }
  }catch(err){
   if(preview&&!preview.closed)preview.close();
   alert(err.message||'Não foi possível abrir o arquivo.');
  }
 }));
 el.querySelectorAll('[data-res-edit]').forEach(b=>b.addEventListener('click',()=>{
  const r=state.reservations.find(x=>x.id===b.dataset.resEdit);if(!r)return;
  const item=el.querySelector('[data-res-item="'+r.id+'"]');
  item.classList.add('is-editing');
  const existing=(r.attachments||[]).map(a=>'<div class="reservation-edit-attachment">'+(a.kind==='link'?'<input type="text" maxlength="100" data-res-attachment-name="'+a.id+'" aria-label="Nome do link" value="'+escapeHtml(a.name)+'">':'<span>'+escapeHtml(a.name)+'</span>')+'<button type="button" data-res-attachment-del="'+a.id+'" aria-label="Remover anexo">×</button></div>').join('');
  const options=[...new Set([...statuses,r.status].filter(Boolean))].map(s=>'<option '+(r.status===s?'selected':'')+'>'+escapeHtml(s)+'</option>').join('');
  item.innerHTML='<form class="reservation-edit-form"><div class="reservation-edit-head"><b>Editar reserva</b><span class="muted">Atualize os dados e anexos</span></div><label>Nome da reserva<input name="name" maxlength="100" value="'+escapeHtml(r.name)+'" required></label><div class="form-row"><label>Destino<input name="place" value="'+escapeHtml(r.place||'')+'" placeholder="Destino"></label><label>Status<select name="status">'+options+'</select></label></div><label>Detalhes / código<input name="details" value="'+escapeHtml(r.details||'')+'" placeholder="Localizador, horário ou observação"></label><div><label>Anexos atuais</label><div class="reservation-edit-attachments">'+(existing||'<small class="muted">Nenhum anexo adicionado.</small>')+'</div></div><label>Adicionar arquivos<input name="files" type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx"></label><div class="form-row"><label>Nome do novo link<input name="linkName" maxlength="100" placeholder="Ex.: Localização do hotel"></label><label>Adicionar link (opcional)<input name="link" type="url" placeholder="https://..."></label></div><small class="form-hint">PDF, imagens e documentos · até 10 MB por arquivo. Os anexos existentes serão mantidos.</small><div class="reservation-edit-actions"><button class="edit-plan-button" type="button" data-res-cancel>Cancelar</button><button class="receive-button" type="submit">Salvar alterações</button></div></form>';
  item.querySelectorAll('[data-res-attachment-del]').forEach(x=>x.addEventListener('click',async()=>{const id=x.dataset.resAttachmentDel;const a=(r.attachments||[]).find(y=>y.id===id);r.attachments=(r.attachments||[]).filter(y=>y.id!==id);if(a?.kind==='file')await removeAttachmentFile(id);save()}));
  item.querySelector('[data-res-cancel]').addEventListener('click',renderReservations);
  item.querySelector('form').addEventListener('submit',async e=>{
   e.preventDefault();const form=e.currentTarget,submit=form.querySelector('[type="submit"]');submit.disabled=true;
   try{
    const files=[...form.elements.files.files];if(files.some(f=>f.size>10*1024*1024))throw new Error('Cada arquivo deve ter no máximo 10 MB.');
    for(const file of files){const id=crypto.randomUUID();await putAttachment(id,file);r.attachments=r.attachments||[];r.attachments.push({id,name:file.name,type:file.type,size:file.size,kind:'file'});}
    for(const field of form.querySelectorAll('[data-res-attachment-name]')){const attachment=(r.attachments||[]).find(x=>x.id===field.dataset.resAttachmentName);if(attachment)attachment.name=field.value.trim()||'Abrir link';}const link=form.elements.link.value.trim();if(link){const parsed=new URL(link);if(!['http:','https:'].includes(parsed.protocol))throw new Error('O link deve começar com http:// ou https://.');r.attachments=r.attachments||[];r.attachments.push({id:crypto.randomUUID(),name:form.elements.linkName.value.trim()||'Abrir link',url:parsed.href,kind:'link'});}
    r.name=form.elements.name.value.trim();r.place=form.elements.place.value.trim();r.status=form.elements.status.value;r.details=form.elements.details.value.trim();save();
   }catch(err){alert(err.message||'Não foi possível atualizar a reserva. Tente novamente.');submit.disabled=false}
  });
 }));
 el.querySelectorAll('[data-res-del]').forEach(b=>b.addEventListener('click',()=>{state.reservations=state.reservations.filter(r=>r.id!==b.dataset.resDel);save()}));
}
let deferredPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;const btn=document.getElementById('installBtn');btn.hidden=false;btn.addEventListener('click',async()=>{deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;btn.hidden=true},{once:true})});
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let refreshing = false;

    if (hadController) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    }

    try {
      const registration = await navigator.serviceWorker.register('./sw.js');
      await registration.update().catch(() => {});
    } catch (error) {
      console.warn('Não foi possível atualizar o aplicativo:', error);
    }
  });
}
renderCountdown();renderFinance();renderTransactions();renderPlannedIncomes();renderPlannedExpenses();renderSuggestions();renderItinerary();renderReservations();

// Sincronização compartilhada do LUA
const LUA_API='https://txcfnqxzcnlojlcwjrjt.supabase.co/functions/v1/lua-api';
const LUA_PUBLIC_KEY='sb_publishable_HMuJQlZo3QvYwp9weg4aoA_GuZJl1H0';
const LUA_CODE_KEY='lua-shared-code-v1';
let cloudCode=localStorage.getItem(LUA_CODE_KEY)||'';
let cloudReady=false,cloudUpdatedAt=null,cloudTimer=null,cloudBusy=false,cloudPending=false;
const cloudStatus=document.getElementById('cloudStatus');
const cloudGate=document.getElementById('cloudGate');
const cloudMessage=document.getElementById('cloudMessage');
function setCloudMessage(message,isError=false){if(cloudMessage){cloudMessage.textContent=message;cloudMessage.classList.toggle('error',isError)}if(cloudStatus)cloudStatus.textContent=message}
async function cloudRequest(path,options={}){
 const headers={apikey:LUA_PUBLIC_KEY,'x-lua-code':cloudCode,...(options.headers||{})};
 if(options.body && !(options.body instanceof ArrayBuffer))headers['Content-Type']='application/json';
 const response=await fetch(LUA_API+path,{...options,headers});
 let data={};try{data=await response.json()}catch{}
 if(!response.ok)throw new Error(data.error||'Falha na comunicação com a nuvem ('+response.status+').');
 return data;
}
function showCloudGate(message='Digite o código compartilhado para conectar este dispositivo.'){
 cloudReady=false;cloudGate.hidden=false;
 const input=document.getElementById('cloudCodeInput');if(input&&cloudCode)input.value=cloudCode;
 setCloudMessage(message);
}
function hideCloudGate(){cloudGate.hidden=true}
function scheduleCloudSave(){
 if(!cloudReady)return;
 cloudPending=true;clearTimeout(cloudTimer);
 cloudTimer=setTimeout(pushCloudState,1200);
}
async function uploadLocalAttachments(){
 const ids=new Set();
 for(const reservation of state.reservations||[])for(const a of reservation.attachments||[])if(a.kind==='file')ids.add(a.id);
 for(const id of ids){
  const blob=await readAttachment(id);
  if(blob)await cloudRequest('/attachments/'+encodeURIComponent(id),{method:'POST',headers:{'Content-Type':blob.type||'application/octet-stream'},body:await blob.arrayBuffer()});
 }
}
async function pushCloudState(){
 if(!cloudReady||cloudBusy||!cloudPending)return;
 cloudBusy=true;cloudPending=false;
 try{
  await uploadLocalAttachments();
  const result=await cloudRequest('/state',{method:'PUT',body:JSON.stringify({payload:state,expectedUpdatedAt:cloudUpdatedAt})});
  cloudUpdatedAt=result.updatedAt;localStorage.setItem(KEY,JSON.stringify(state));
  setCloudMessage('Sincronizado · seus dados estão salvos na nuvem.');
 }catch(error){
  if(error.message.includes('alterados em outro dispositivo')||error.message.includes('outro dispositivo')){
   cloudPending=false;setCloudMessage('Há alterações mais recentes no outro dispositivo. Atualize a página para carregar a versão compartilhada antes de editar.',true);
  }else{cloudPending=true;setCloudMessage('Não foi possível sincronizar. Seus dados continuam salvos neste dispositivo. '+error.message,true)}
 }finally{cloudBusy=false;if(cloudPending)clearTimeout(cloudTimer),cloudTimer=setTimeout(pushCloudState,5000)}
}
function renderAllState(){
 localStorage.setItem(KEY,JSON.stringify(state));
 renderFinance();renderTransactions();renderPlannedIncomes();renderPlannedExpenses();renderSuggestions();renderItinerary();renderReservations();
}
async function connectCloud(code){
 cloudCode=code.trim();if(cloudCode.length<8)throw new Error('Use um código com pelo menos 8 caracteres.');
 const result=await cloudRequest('/state');
 localStorage.setItem(LUA_CODE_KEY,cloudCode);
 if(result.payload){
  const localBackup=localStorage.getItem(KEY);if(localBackup&&!localStorage.getItem('lua-de-mel-local-backup-before-cloud'))localStorage.setItem('lua-de-mel-local-backup-before-cloud',localBackup);
  state={...initial,...result.payload};
  if(!Array.isArray(state.reservations))state.reservations=[];
  for(const item of defaultReservations)if(!state.reservations.some(r=>r.id===item.id))state.reservations.unshift(structuredClone(item));
  cloudUpdatedAt=result.updatedAt;renderAllState();cloudReady=true;hideCloudGate();
  setCloudMessage('Conectado e sincronizado com a nuvem.');
 }else{
  document.getElementById('cloudImportChoice').hidden=false;
  setCloudMessage('Conexão validada. A nuvem ainda está vazia. Escolha importar os dados deste dispositivo ou começar sem importar.');
 }
}
document.getElementById('cloudConnectBtn').addEventListener('click',async()=>{
 const btn=document.getElementById('cloudConnectBtn');
 const input=document.getElementById('cloudCodeInput');
 const originalText=btn.textContent;
 btn.disabled=true;
 btn.classList.add('is-loading');
 btn.setAttribute('aria-busy','true');
 btn.textContent='Conectando...';
 input.disabled=true;
 setCloudMessage('Verificando o código e carregando o planejamento. Aguarde...');
 try{
  await connectCloud(input.value);
 }catch(e){
  setCloudMessage(e.message==='Código de acesso inválido.'?'Código não confere. Confira se digitou exatamente como foi cadastrado, respeitando letras maiúsculas e minúsculas.':e.message,true);
 }finally{
  btn.disabled=false;
  btn.classList.remove('is-loading');
  btn.removeAttribute('aria-busy');
  btn.textContent=originalText;
  input.disabled=false;
 }
});
document.getElementById('cloudCodeInput').addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!document.getElementById('cloudConnectBtn').disabled){
  e.preventDefault();
  document.getElementById('cloudConnectBtn').click();
 }
});
document.getElementById('cloudImportBtn').addEventListener('click',async()=>{
 const btn=document.getElementById('cloudImportBtn');btn.disabled=true;
 try{
  await uploadLocalAttachments();
  const result=await cloudRequest('/state',{method:'PUT',body:JSON.stringify({payload:state,expectedUpdatedAt:null})});
  cloudUpdatedAt=result.updatedAt;localStorage.setItem(KEY,JSON.stringify(state));cloudReady=true;hideCloudGate();
  setCloudMessage('Planejamento deste dispositivo importado e sincronizado com sucesso.');
 }catch(e){setCloudMessage(e.message,true)}
 finally{btn.disabled=false}
});
document.getElementById('cloudStartEmptyBtn').addEventListener('click',async()=>{
 state={...initial,reservations:defaultReservations.map(x=>structuredClone(x))};
 try{
  const result=await cloudRequest('/state',{method:'PUT',body:JSON.stringify({payload:state,expectedUpdatedAt:null})});
  cloudUpdatedAt=result.updatedAt;cloudReady=true;renderAllState();hideCloudGate();setCloudMessage('Espaço compartilhado criado.'); 
 }catch(e){setCloudMessage(e.message,true)}
});
async function refreshCloudState(){
 if(!cloudReady||cloudBusy||cloudPending)return;
 try{
  const result=await cloudRequest('/state');
  if(result.updatedAt&&result.updatedAt!==cloudUpdatedAt&&result.payload){
   state={...initial,...result.payload};cloudUpdatedAt=result.updatedAt;renderAllState();
   setCloudMessage('Atualizado com alterações do outro dispositivo.');
  }
 }catch(e){setCloudMessage('Falha ao atualizar: '+e.message,true)}
}
setInterval(refreshCloudState,12000);
window.addEventListener('focus',refreshCloudState);
async function openCloudAttachment(id,preview){
 const result=await cloudRequest('/attachments/'+encodeURIComponent(id));
 if(preview&&!preview.closed){
  preview.location.replace(result.url);
 }else{
  const link=document.createElement('a');
  link.href=result.url;
  link.target='_blank';
  link.rel='noopener';
  link.click();
 }
}

if(cloudCode)connectCloud(cloudCode).catch(e=>showCloudGate(e.message));else showCloudGate();

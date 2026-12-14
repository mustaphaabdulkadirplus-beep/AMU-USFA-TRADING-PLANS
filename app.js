
const $=s=>document.querySelector(s);
const $$=s=>document.querySelectorAll(s);

const read=(k)=>{
try{return JSON.parse(localStorage.getItem(k)||'[]')}
catch{return []}
};

const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));

function show(id){
$$('.view').forEach(v=>v.classList.toggle('active',v.id===id));

$$('[data-go]').forEach(b=>
b.classList.toggle('selected',
b.classList.contains('navitem')&&b.dataset.go===id
));

window.scrollTo({top:0,behavior:'smooth'});
}

$$('[data-go]').forEach(b=>
b.addEventListener('click',()=>show(b.dataset.go))
);

function renderPlans(){
const items=read('amu_plans');

$('#planCount').textContent=items.length;

$('#plansList').innerHTML=items.map((p,i)=>`
<article class="entry">
<div class="entryhead">
<h3>${esc(p.title)}</h3>
<button class="delete" data-delete-plan="${i}">Delete</button>
</div>
<p>${esc(p.market)} · ${esc(p.timeframe)} · ${esc(p.direction)} · Risk ${esc(p.risk)}%</p>
<p>${esc(p.conditions||'No entry conditions added.')}</p>
<p>${esc(p.rules||'No SL/TP rules added.')}</p>
</article>
`).join('')||'<p class="muted">No plans saved yet.</p>';

$$('[data-delete-plan]').forEach(b=>b.onclick=()=>{
const a=read('amu_plans');
a.splice(+b.dataset.deletePlan,1);
write('amu_plans',a);
renderPlans();
});
}

$('#planForm').addEventListener('submit',e=>{
e.preventDefault();

const p=Object.fromEntries(new FormData(e.target));
const a=read('amu_plans');

a.unshift(p);
write('amu_plans',a);

e.target.reset();
e.target.elements.risk.value='0.10';

renderPlans();
alert('Trading plan saved on this device.');
});

function renderTrades(){
const a=read('amu_trades');

$('#tradeCount').textContent=a.length;

$('#journalList').innerHTML=a.map((t,i)=>`
<article class="entry">
<div class="entryhead">
<h3>${esc(t.market)} · ${esc(t.direction)}</h3>
<button class="delete" data-delete-trade="${i}">Delete</button>
</div>
<p>${esc(t.date)} · <b>${Number(t.result)>=0?'+':''}$${Number(t.result).toFixed(2)}</b> · ${esc(t.setup||'No setup specified')}</p>
<p>${esc(t.lesson||'No lesson recorded.')}</p>
</article>
`).join('')||'<p class="muted">No journal entries yet.</p>';

$$('[data-delete-trade]').forEach(b=>b.onclick=()=>{
const a=read('amu_trades');
a.splice(+b.dataset.deleteTrade,1);
write('amu_trades',a);
renderTrades();
});
}

$('#tradeForm').elements.date.value=new Date().toISOString().slice(0,10);

$('#tradeForm').addEventListener('submit',e=>{
e.preventDefault();

const t=Object.fromEntries(new FormData(e.target));
const a=read('amu_trades');

a.unshift(t);
write('amu_trades',a);

e.target.reset();
e.target.elements.date.value=new Date().toISOString().slice(0,10);

renderTrades();
alert('Journal entry saved on this device.');
});

$('#instrument').addEventListener('change',e=>{
$('#unitValue').value=e.target.value;
});

$('#calcForm').addEventListener('submit',e=>{
e.preventDefault();

const bal=+$('#balance').value;
const risk=+$('#riskPct').value;
const stop=+$('#stop').value;
const val=+$('#unitValue').value;

if(!(bal>0&&risk>0&&stop>0&&val>0)){
alert('Enter positive numbers in all fields.');
return;
}

const money=bal*risk/100;
const lot=money/(stop*val);

$('#calcResult').innerHTML=`
<span>Estimated risk amount</span>
<strong>$${money.toFixed(2)}</strong>
<small>Estimated position size: ${lot.toFixed(3)} lots · Based on the unit value you entered.</small>
`;
});

function esc(s){
return String(s??'').replace(/[&<>"']/g,c=>({
'&':'&amp;',
'<':'&lt;',
'>':'&gt;',
'"':'&quot;',
"'":'&#39;'
}[c]));
}

renderPlans();
renderTrades();

let deferredPrompt;

window.addEventListener('beforeinstallprompt',e=>{
e.preventDefault();
deferredPrompt=e;
$('#installBtn').classList.remove('hidden');
});

$('#installBtn').addEventListener('click',async()=>{
if(!deferredPrompt)return;

deferredPrompt.prompt();
await deferredPrompt.userChoice;

deferredPrompt=null;
$('#installBtn').classList.add('hidden');
});

if('serviceWorker'in navigator&&location.protocol.startsWith('http')){
navigator.serviceWorker.register('./sw.js').catch(()=>{});
}

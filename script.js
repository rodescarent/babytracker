const STORAGE_KEY = 'babyTrackerRecords_v2';
const API_URL = (window.BABY_TRACKER_API_URL || '').trim();
let records = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let selectedFeed = 'bottle';
let selectedQuarterOunces = 12;
let cloudReady = false;
const $ = id => document.getElementById(id);

function localDateTimeParts(date = new Date()) { const pad=n=>String(n).padStart(2,'0'); return {date:`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`,time:`${pad(date.getHours())}:${pad(date.getMinutes())}`}; }
function setCurrentDateTime(){const p=localDateTimeParts();$('feedDate').value=p.date;$('feedTime').value=p.time;refreshDateTimeLimits();}
function saveLocal(){localStorage.setItem(STORAGE_KEY,JSON.stringify(records));}
function saveRecords(){saveLocal();render();}
function makeId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function eventDate(r){return new Date(`${r.date}T${r.time}`)}
function today(){return localDateTimeParts().date}
function fmtTime(date){return date.toLocaleTimeString('en-CA',{hour:'numeric',minute:'2-digit',hour12:true});}
function fmtDate(date){return date.toLocaleDateString('es-CA',{weekday:'long',day:'numeric',month:'long',year:'numeric'});}
function formatOunces(q){const whole=Math.floor(q/4),fraction=q%4,fr=['','¼','½','¾'];return whole?`${whole}${fr[fraction]} oz`:`${fr[fraction]} oz`;}
function showToast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200);}

// JSONP transport works when the app is opened as a local file and avoids browser CORS issues.
function apiRequest(params){return new Promise((resolve,reject)=>{if(!API_URL){reject(new Error('Google Sheets no está conectado'));return;}const cb='babyTrackerJsonp_'+Date.now()+'_'+Math.random().toString(36).slice(2);const script=document.createElement('script');const timeout=setTimeout(()=>{cleanup();reject(new Error('Tiempo de espera agotado al conectar con Google Sheets'));},15000);function cleanup(){clearTimeout(timeout);delete window[cb];script.remove();}window[cb]=data=>{cleanup();if(data&&data.ok)resolve(data);else reject(new Error(data?.error||'Error de Google Sheets'));};script.onerror=()=>{cleanup();reject(new Error('No se pudo conectar con Google Sheets'));};const query=new URLSearchParams({...params,callback:cb});script.src=API_URL+(API_URL.includes('?')?'&':'?')+query.toString();document.head.appendChild(script);});}
async function loadCloudRecords(){if(!API_URL)return;try{const response=await apiRequest({action:'get'});const cloudRecords=response.records||[];
  // If the cloud sheet is empty, migrate records stored locally in this browser once.
  if(cloudRecords.length===0&&records.length){showToast('Importando registros locales a Google Sheets…');for(const r of records){await apiRequest({action:'add',id:r.id,type:r.type,date:r.date,time:r.time,ounces:r.ounces==null?'':r.ounces});}const reloaded=await apiRequest({action:'get'});records=reloaded.records||[];showToast('Registros anteriores sincronizados ☁️');}
  else records=cloudRecords;
  cloudReady=true;saveLocal();render();
}catch(e){showToast('Google Sheets: '+e.message+' · usando datos locales');}}
async function addRecord(type,date=today(),time=localDateTimeParts().time,ounces=null){const r={id:makeId(),type,date,time,ounces};records.push(r);saveRecords();showToast(type==='pee'?'Pipí registrado 💧':type==='poop'?'Popó registrada 💩':'Toma registrada 🍼');if(API_URL){try{await apiRequest({action:'add',id:r.id,type:r.type,date:r.date,time:r.time,ounces:r.ounces==null?'':r.ounces});}catch(e){showToast('Guardado local; error al sincronizar ☁️');}}}
function render(){const dayRecords=records.filter(r=>r.date===today());const bottles=dayRecords.filter(r=>r.type==='bottle'),breasts=dayRecords.filter(r=>r.type==='breast');$('bottleCount').textContent=bottles.length;$('breastCount').textContent=breasts.length;$('totalFeeds').textContent=bottles.length+breasts.length;const totalQuarterOz=bottles.reduce((sum,r)=>sum+Math.round(Number(r.ounces||0)*4),0);$('totalOunces').textContent=formatOunces(totalQuarterOz);$('peeCount').textContent=dayRecords.filter(r=>r.type==='pee').length;$('poopCount').textContent=dayRecords.filter(r=>r.type==='poop').length;renderLastEvents();}
function latestOf(types){return records.filter(r=>types.includes(r.type)).sort((a,b)=>eventDate(b)-eventDate(a))[0]||null;}
function formatLastEvent(record){if(!record)return 'Sin registros';const d=eventDate(record),time=fmtTime(d);return record.date===today()?time:`${time} · ${d.toLocaleDateString('es-CA',{day:'numeric',month:'short'})}`;}
function renderLastEvents(){$('lastFeed').textContent=formatLastEvent(latestOf(['bottle','breast']));$('lastPee').textContent=formatLastEvent(latestOf(['pee']));$('lastPoop').textContent=formatLastEvent(latestOf(['poop']));}
function selectFeed(feed){selectedFeed=feed;document.querySelectorAll('.choice').forEach(button=>{const active=button.dataset.feed===feed;button.classList.toggle('active',active);button.setAttribute('aria-pressed',active?'true':'false');});$('amountSection').hidden=feed==='breast';$('saveFeed').textContent=feed==='breast'?'✓  Guardar toma de pecho':'✓  Guardar toma';}
function updateOunceDisplay(){const whole=Math.floor(selectedQuarterOunces/4),fraction=selectedQuarterOunces%4;$('ounceWholeSelect').value=String(whole);$('ounceFractionSelect').value=String(fraction);const fs=$('ounceFractionSelect');[...fs.options].forEach(o=>o.disabled=whole===10&&o.value!=='0');if(whole===10&&fraction!==0){selectedQuarterOunces=40;fs.value='0';}}
function updateOuncesFromMenus(){let whole=Number($('ounceWholeSelect').value),fraction=Number($('ounceFractionSelect').value);if(whole===10)fraction=0;selectedQuarterOunces=whole*4+fraction;updateOunceDisplay();}
function refreshDateTimeLimits(){const p=localDateTimeParts(),di=$('feedDate'),ti=$('feedTime');di.max=p.date;if(di.value===p.date)ti.max=p.time;else ti.removeAttribute('max');}
function isFutureDateTime(d,t){return !!d&&!!t&&new Date(`${d}T${t}`)>new Date();}
$('useNow').onclick=setCurrentDateTime;document.querySelectorAll('.choice').forEach(b=>b.onclick=()=>selectFeed(b.dataset.feed));$('ounceWholeSelect').onchange=updateOuncesFromMenus;$('ounceFractionSelect').onchange=updateOuncesFromMenus;$('feedDate').addEventListener('change',refreshDateTimeLimits);$('feedTime').addEventListener('change',refreshDateTimeLimits);
$('saveFeed').onclick=async()=>{refreshDateTimeLimits();const d=$('feedDate').value,t=$('feedTime').value;if(!d||!t){showToast('Selecciona fecha y hora');return;}if(d>today()){showToast('No puedes seleccionar una fecha futura');return;}if(isFutureDateTime(d,t)){showToast('No puedes seleccionar una hora futura');return;}const oz=selectedFeed==='bottle'?selectedQuarterOunces/4:null;await addRecord(selectedFeed,d,t,oz);setCurrentDateTime();};
$('quickPee').onclick=()=>{const p=localDateTimeParts();addRecord('pee',p.date,p.time);};$('quickPoop').onclick=()=>{const p=localDateTimeParts();addRecord('poop',p.date,p.time);};
function updateClock(){const n=new Date();$('todayLabel').textContent=fmtDate(n);$('clock').textContent=fmtTime(n);refreshDateTimeLimits();}
setCurrentDateTime();selectFeed(selectedFeed);updateOunceDisplay();updateClock();setInterval(updateClock,1000);render();if(API_URL)loadCloudRecords();

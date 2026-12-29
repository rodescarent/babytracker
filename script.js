const STORAGE_KEY = 'babyTrackerRecords_v3';
const API_URL = (window.BABY_TRACKER_API_URL || '').trim();
let records = [];
let babies = [];
let medications = [];
let pendingMedicationReminderId = '';
let upcomingEvents = [];
let currentUser = null;
let sessionToken = localStorage.getItem('babyTrackerSession') || '';
let activeBabyId = localStorage.getItem('babyTrackerActiveBaby') || '';
let selectedFeed = 'bottle';
let selectedQuarterOunces = 12;
let reminderShownFor = '';
let authMode = 'login';
let familyRefreshSequence = 0;
const $ = id => document.getElementById(id);
function localDateTimeParts(date = new Date()) { const pad=n=>String(n).padStart(2,'0'); return {date:`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`,time:`${pad(date.getHours())}:${pad(date.getMinutes())}`}; }
function setCurrentDateTime(){const p=localDateTimeParts();$('feedDate').value=p.date;$('feedTime').value=p.time;refreshDateTimeLimits();}
function saveLocal(){localStorage.setItem(STORAGE_KEY+':'+activeBabyId,JSON.stringify(records));}
function saveRecords(){saveLocal();render();}
function makeId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,10)}
function eventDate(r){return new Date(`${r.date}T${r.time||'12:00'}`)}
function today(){return localDateTimeParts().date}
function fmtTime(date){return date.toLocaleTimeString(window.BabyTrackerI18n?.locale()||'es-CA',{hour:'numeric',minute:'2-digit',hour12:true});}
function fmtDate(date){return date.toLocaleDateString(window.BabyTrackerI18n?.locale()||'es-CA',{weekday:'long',day:'numeric',month:'long',year:'numeric'});}
function formatOunces(q){const whole=Math.floor(q/4),fraction=q%4,fr=['','¼','½','¾'];return whole?`${whole}${fr[fraction]} oz`:`${fr[fraction]} oz`;}
function formatSleepDuration(hours){const totalMinutes=Math.round(Number(hours||0)*60),h=Math.floor(totalMinutes/60),m=totalMinutes%60;return `${h} h${m?` ${m} min`:''}`;}
function formatWeight(value){return Number(value||0).toFixed(3).replace(/0+$/,'').replace(/\.$/,'');}
function showToast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400);}
let syncStatusTimer=0;function setSyncStatus(state){const el=$('syncStatus');if(!el)return;clearTimeout(syncStatusTimer);el.hidden=false;el.className='sync-status '+state;if(state==='syncing'){el.innerHTML='<span class="sync-cloud sync-cloud-loading" aria-hidden="true">☁</span><span>Sincronizando base de datos...</span>';el.setAttribute('aria-label','Sincronizando base de datos');}else if(state==='offline'){el.innerHTML='<span class="sync-cloud" aria-hidden="true">☁̸</span><span>Sin conexión</span>';el.setAttribute('aria-label','Sin conexión');}else if(state==='success'){el.textContent='Sincronización exitosa';el.setAttribute('aria-label','Sincronización exitosa');syncStatusTimer=setTimeout(()=>{el.hidden=true;el.className='sync-status';el.textContent='';},2600);}}
function apiRequest(params){return new Promise((resolve,reject)=>{if(!API_URL){reject(new Error('Google Sheets no está conectado'));return;}const cb='babyTrackerJsonp_'+Date.now()+'_'+Math.random().toString(36).slice(2);const script=document.createElement('script');const timeout=setTimeout(()=>{cleanup();reject(new Error('Tiempo de espera agotado al conectar con Google Sheets'));},20000);function cleanup(){clearTimeout(timeout);delete window[cb];script.remove();}window[cb]=data=>{cleanup();if(data&&data.ok)resolve(data);else reject(new Error(data?.error||'Error de Google Sheets'));};script.onerror=()=>{cleanup();reject(new Error('No se pudo conectar con Google Sheets'));};const query=new URLSearchParams({...params,callback:cb});script.src=API_URL+(API_URL.includes('?')?'&':'?')+query.toString();document.head.appendChild(script);});}
async function passwordDigest(password){const bytes=new TextEncoder().encode(password);const hash=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,'0')).join('');}
function setAuthMode(mode){authMode=mode;$('showLogin').classList.toggle('active',mode==='login');$('showRegister').classList.toggle('active',mode==='register');$('nameLabel').hidden=mode!=='register';$('authName').required=mode==='register';if($('familyCodeLabel'))$('familyCodeLabel').hidden=mode!=='register';$('authPassword').autocomplete=mode==='register'?'new-password':'current-password';$('authSubmit').textContent=mode==='register'?'Crear cuenta':'Entrar';$('authMessage').textContent='';}
function showApp(){ $('authScreen').hidden=true;$('appShell').hidden=false;if($('appDrawer'))setDrawer(false); }
function showAuth(){ $('authScreen').hidden=false;$('appShell').hidden=true; }
function isLoginPage(){return /(?:^|\/)login\.html$/i.test(location.pathname);}
function loginReturnTarget(){const requested=new URLSearchParams(location.search).get('return')||'index.html';return /^[a-z0-9_-]+\.html$/i.test(requested)&&!/^login\.html$/i.test(requested)?requested:'index.html';}
function goToLogin(){const target=location.pathname.split('/').pop()||'index.html';const safeTarget=/^[a-z0-9_-]+\.html$/i.test(target)&&!/^login\.html$/i.test(target)?target:'index.html';location.replace('login.html?return='+encodeURIComponent(safeTarget));}
function loadLocalForBaby(){try{records=JSON.parse(localStorage.getItem(STORAGE_KEY+':'+activeBabyId)||'[]');}catch(_){records=[];}}
async function authSubmit(e){e.preventDefault();const email=$('authEmail').value.trim().toLowerCase(),password=$('authPassword').value;const msg=$('authMessage');msg.textContent='Conectando…';try{const hash=await passwordDigest(password);let result;if(authMode==='register'){result=await apiRequest({action:'register',name:$('authName').value.trim(),email,passwordHash:hash,familyCode:$('authFamilyCode')?.value.trim().toUpperCase()||''});}else{result=await apiRequest({action:'login',email,passwordHash:hash});}sessionToken=result.token;currentUser=result.user;localStorage.setItem('babyTrackerSession',sessionToken);await refreshFamilyData();msg.textContent='';$('authPassword').value='';if(isLoginPage())location.replace(loginReturnTarget());}catch(err){msg.textContent=err.message;}}
function saveFamilyCache(){try{localStorage.setItem('babyTrackerFamilyCache',JSON.stringify({user:currentUser?{id:currentUser.id,name:currentUser.name,email:currentUser.email||'',familyId:currentUser.familyId||''}:null,babies}));}catch(_){} }
function restoreFamilyCache(){try{const cached=JSON.parse(localStorage.getItem('babyTrackerFamilyCache')||'null');if(!cached||!Array.isArray(cached.babies))return false;currentUser=cached.user||null;babies=cached.babies;if(!babies.length){showApp();$('babyModal').hidden=false;$('cancelBaby').hidden=true;return true;}if(!babies.some(b=>b.id===activeBabyId))activeBabyId=babies[0].id;localStorage.setItem('babyTrackerActiveBaby',activeBabyId);$('babySelect').innerHTML=babies.map(b=>`<option value="${escapeHtml(b.id)}">${escapeHtml(b.name)}</option>`).join('');$('babySelect').value=activeBabyId;loadLocalForBaby();try{medications=JSON.parse(localStorage.getItem('babyTrackerMedications:'+activeBabyId)||'[]');}catch(_){medications=[];}try{upcomingEvents=JSON.parse(localStorage.getItem('babyTrackerEvents:'+activeBabyId)||'[]');}catch(_){upcomingEvents=[];}showApp();render();renderMedicationControls();renderUpcomingTile();checkMedicationReminders();return true;}catch(_){return false;}}
function isExpiredSessionError(error){return /la sesión expiró|sesión no válida|session expired|invalid session/i.test(String(error?.message||error||''));}
function mergeRecordsPreservingLocal(serverRecords,localRecords){const merged=new Map();(serverRecords||[]).forEach(r=>{if(r?.id!=null)merged.set(String(r.id),r);});(localRecords||[]).forEach(r=>{if(r?.id!=null)merged.set(String(r.id),r);});return [...merged.values()].sort((a,b)=>eventDate(a)-eventDate(b));}
async function refreshFamilyData(){const refreshId=++familyRefreshSequence;const requestedBabyId=activeBabyId;setSyncStatus('syncing');const data=await apiRequest({action:'bootstrap',token:sessionToken,babyId:requestedBabyId});if(refreshId!==familyRefreshSequence||activeBabyId!==requestedBabyId)return;currentUser=data.user;babies=data.babies||[];saveFamilyCache();if(!babies.length){showApp();$('babyModal').hidden=false;$('cancelBaby').hidden=true;setSyncStatus('success');return;}if(!babies.some(b=>b.id===activeBabyId))activeBabyId=babies[0].id;localStorage.setItem('babyTrackerActiveBaby',activeBabyId);$('babySelect').innerHTML=babies.map(b=>`<option value="${escapeHtml(b.id)}">${escapeHtml(b.name)}</option>`).join('');$('babySelect').value=activeBabyId;let cachedRecords=[];try{cachedRecords=JSON.parse(localStorage.getItem(STORAGE_KEY+':'+activeBabyId)||'[]');}catch(_){}records=mergeRecordsPreservingLocal(data.records||[],mergeRecordsPreservingLocal(cachedRecords,records));medications=data.medications||[];upcomingEvents=data.events||[];saveLocal();try{localStorage.setItem('babyTrackerMedications:'+activeBabyId,JSON.stringify(medications));localStorage.setItem('babyTrackerEvents:'+activeBabyId,JSON.stringify(upcomingEvents));}catch(_){}showApp();resetBabyAi();render();renderMedicationControls();renderUpcomingTile();checkMedicationReminders();setSyncStatus('success');}

let pendingPrivacyAction='';
function openPrivacySettings(){
  $('privacyConfirmPanel').hidden=true;$('privacyGeneralStatus').textContent='';$('privacyConfirmStatus').textContent='';$('privacyPasswordInput').value='';$('accountPrivacyModal').hidden=false;
}
function choosePrivacyAction(action){
  pendingPrivacyAction=action;const isAccount=action==='deleteaccount';
  $('privacyConfirmPanel').hidden=false;
  $('privacyConfirmTitle').textContent=isAccount?'Eliminar cuenta definitivamente':'Borrar todos mis datos';
  $('privacyConfirmWarning').textContent=isAccount?'Al continuar, tu cuenta será eliminada y también se borrarán automáticamente todos los datos familiares y las sesiones asociadas.':'Se borrarán todos los perfiles de bebés, registros y medicamentos de tu familia. Tu cuenta seguirá activa.';
  $('privacyPasswordInput').value='';$('privacyConfirmStatus').textContent='';
  $('executePrivacyAction').disabled=true;
  $('executePrivacyAction').textContent=isAccount?'Eliminar cuenta y todos sus datos':'Borrar todos mis datos';$('privacyPasswordInput').focus();
}
function clearFamilyLocalData(){
  const removeKeys=[];
  for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key&&(key.startsWith(STORAGE_KEY+':')||key.startsWith('babyMedAlert:')||key==='babyReminderShown'||key==='babyTrackerActiveBaby'||key==='babyTrackerRecords_v3'||key==='babyTrackerFamilyCache'))removeKeys.push(key);}
  removeKeys.forEach(k=>localStorage.removeItem(k));records=[];babies=[];medications=[];activeBabyId='';babyAiHistory=[];reminderShownFor='';if(typeof resetBabyAi==='function')resetBabyAi();
}
function closePrivacySettings(){ $('accountPrivacyModal').hidden=true;pendingPrivacyAction=''; }
async function executePrivacyAction(){
  const isAccount=pendingPrivacyAction==='deleteaccount';
  const password=$('privacyPasswordInput').value||'';
  if(!pendingPrivacyAction||!password)return;
  const button=$('executePrivacyAction');button.disabled=true;$('privacyConfirmStatus').textContent='Procesando solicitud…';
  try{
    const passwordHash=await passwordDigest(password);
    await apiRequest({action:pendingPrivacyAction,token:sessionToken,passwordHash});
    $('privacyPasswordInput').value='';clearFamilyLocalData();closePrivacySettings();
    if(isAccount){sessionToken='';currentUser=null;localStorage.removeItem('babyTrackerSession');localStorage.removeItem('babyTrackerFamilyCache');localStorage.removeItem('babyTrackerActiveBaby');location.replace('login.html?accountDeleted=1');return;}
    await refreshFamilyData();showToast('Todos los datos familiares fueron eliminados.');
  }catch(err){$('privacyConfirmStatus').textContent=err.message||'No se pudo completar la operación.';button.disabled=false;}
}

function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function syncAdd(r){if(!API_URL)return;await apiRequest({action:'add',token:sessionToken,babyId:activeBabyId,id:r.id,type:r.type,date:r.date,time:r.time||'12:00',ounces:r.ounces==null?'':r.ounces,durationHours:r.durationHours??'',weightKg:r.weightKg??'',heightCm:r.heightCm??'',medicationId:r.medicationId??'',medicationName:r.medicationName??''});}
async function loadCloudRecords(){if(!API_URL){render();return;}const requestedBabyId=activeBabyId;const localSnapshot=records.slice();try{const response=await apiRequest({action:'records',token:sessionToken,babyId:requestedBabyId});if(activeBabyId!==requestedBabyId)return;records=mergeRecordsPreservingLocal(response.records||[],mergeRecordsPreservingLocal(localSnapshot,records));saveLocal();render();resetBabyAi();showToast('Datos sincronizados ☁️');}catch(e){showToast('Google Sheets: '+e.message);render();}}
async function syncSharedFamilyUpdates(){if(!API_URL||!sessionToken||!activeBabyId||!currentUser?.familyId)return;try{const response=await apiRequest({action:'records',token:sessionToken,babyId:activeBabyId});const merged=new Map();(response.records||[]).forEach(r=>merged.set(String(r.id),r));records.forEach(r=>{if(!merged.has(String(r.id)))merged.set(String(r.id),r);});records=[...merged.values()].sort((a,b)=>eventDate(a)-eventDate(b));saveLocal();render();}catch(e){console.warn('Sincronización familiar pendiente:',e.message);}}
async function loadMedications(){if(!API_URL||!sessionToken||!activeBabyId)return;try{const d=await apiRequest({action:'medications',token:sessionToken,babyId:activeBabyId});medications=d.medications||[];renderMedicationControls();checkMedicationReminders();}catch(e){showToast('Medicamentos: '+e.message);}}
function loadUpcomingEvents(){renderUpcomingTile();}
function relativeTime(target,past=false){if(!target||isNaN(target.getTime()))return past?'Sin registros':'Sin programar';const diff=target.getTime()-Date.now(),mins=Math.max(0,Math.round(Math.abs(diff)/60000));if(mins<1)return past?'Hace menos de 1 min':'Ahora';if(mins<60)return past?`Hace ${mins} min`:`En ${mins} min`;const hours=Math.floor(mins/60),rest=mins%60;if(hours<24)return past?`Hace ${hours} h${rest?` ${rest} min`:''}`:`En ${hours} h${rest?` ${rest} min`:''}`;const days=Math.floor(hours/24);return past?`Hace ${days} día${days===1?'':'s'}`:days===1?'Mañana':`En ${days} días`;}
function renderHomeTimes(){[['pee','peeTileTime'],['poop','poopTileTime'],['breast','breastTileTime'],['bottle','bottleTileTime']].forEach(([type,id])=>{const el=$(id);if(el){const r=latestOf([type]);el.textContent=r?relativeTime(eventDate(r),true):'Sin registros';}});}
function renderUpcomingTile(){const el=$('eventTileTime');if(!el)return;const next=(upcomingEvents||[]).map(event=>({event,date:new Date(`${event.date}T${event.time||'12:00'}`)})).filter(x=>!isNaN(x.date)&&x.date.getTime()>=Date.now()).sort((a,b)=>a.date-b.date)[0];el.textContent=next?`Próxima: ${relativeTime(next.date)}`:'Sin programar';}
function renderMedicationControls(){const select=$('administerMedicationSelect');if(!select)return;select.innerHTML=medications.length?'<option value="">Selecciona un medicamento</option>'+medications.map(m=>`<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)} · ${escapeHtml(localizedMedicationDose(m.dose))}</option>`).join(''):'<option value="">No hay medicamentos registrados</option>';$('administerMedicationBtn').disabled=!medications.length;const history=records.filter(r=>r.type==='medication').sort((a,b)=>eventDate(b)-eventDate(a)).slice(0,5);$('recentMedicationRecords').innerHTML=history.length?history.map(r=>`<div class="medication-history-item"><strong>${escapeHtml(r.medicationName||'Medicamento')}</strong><span>${dateLabel(r)} · ${fmtTime(eventDate(r))}</span></div>`).join(''):'<p class="empty-state">Todavía no hay administraciones registradas.</p>';const next=medications.map(m=>({m,due:medicationNextDue(m)})).filter(x=>x.due).sort((a,b)=>a.due-b.due)[0];const tile=$('medicineTileTime');if(tile)tile.textContent=next?`Próxima: ${relativeTime(next.due)}`:'Sin programar';const hint=$('medicationReminderHint');if(hint)hint.textContent=next?`Próximo aviso estimado: ${next.m.name} · ${fmtDate(next.due)} · ${fmtTime(next.due)}.`:'Los avisos se calculan según la frecuencia registrada.';}
function localizedMedicationDose(dose){let value=String(dose||'');if(window.BabyTrackerI18n?.language==='en'){value=value.replace(/gotas/gi,'drops').replace(/tableta\(s\)/gi,'tablets').replace(/cápsula\(s\)/gi,'capsules').replace(/cucharadita\(s\)/gi,'teaspoons').replace(/\botro\b/gi,'other').replace(/cada\s+(\d+)\s*h/gi,'every $1 h');}return value;}
function medicationIntervalHours(m){const match=String(m.dose||'').match(/cada\s+(\d+)\s*h/i);return match?Number(match[1]):0;}
function medicationNextDue(m){const hours=medicationIntervalHours(m);if(!hours)return null;const previous=records.filter(r=>r.type==='medication'&&r.medicationName===m.name).sort((a,b)=>eventDate(b)-eventDate(a))[0];const base=previous?eventDate(previous):new Date(m.created||Date.now());let due=new Date(base.getTime()+hours*3600000);const alertKey='babyMedAlert:'+activeBabyId+':'+m.id;const lastAlert=Number(localStorage.getItem(alertKey)||0);if(lastAlert>=due.getTime())due=new Date(lastAlert+hours*3600000);return due;}
function checkMedicationReminders(){if(!medications.length||!$('medicationReminderModal'))return;const now=Date.now();for(const m of medications){const due=medicationNextDue(m);if(!due||due.getTime()>now)continue;const key='babyMedAlert:'+activeBabyId+':'+m.id;const last=Number(localStorage.getItem(key)||0);if(last>=due.getTime())continue;localStorage.setItem(key,String(due.getTime()));pendingMedicationReminderId=m.id;$('medicationReminderDescription').textContent=`Según el horario que registraste, corresponde revisar la dosis de ${m.name} (${m.dose}). Confirma la indicación del profesional de salud.`;$('medicationReminderModal').hidden=false;if('Notification'in window&&Notification.permission==='granted'){try{new Notification('Baby Tracker · Medicamento',{body:`Revisa el horario registrado para ${m.name}.`});}catch(_){}}break;}}
async function administerSelectedMedication(){const id=$('administerMedicationSelect').value;const m=medications.find(x=>x.id===id);if(!m){showToast('Selecciona un medicamento.');return;}if(!confirm(`¿Confirmas que administraste ${m.name} (${m.dose})?`))return;const p=selectedRecordDateTime();if(!p.date||!p.time||p.date>today()||(p.date===today()&&isFutureDateTime(p.date,p.time))){showToast('No puedes registrar una fecha u hora futura.');return;}const r={id:makeId(),babyId:activeBabyId,type:'medication',date:p.date,time:p.time,medicationId:m.id,medicationName:m.name};records.push(r);saveRecords();try{await syncAdd(r);showToast('Administración registrada.');renderMedicationControls();$('medicationPickerModal').hidden=true;if(pendingMedicationReminderId===m.id){$('medicationReminderModal').hidden=true;pendingMedicationReminderId='';} }catch(e){records=records.filter(x=>x.id!==r.id);saveRecords();showToast('No se pudo guardar en Google Sheets: '+e.message);}}
function selectedRecordDateTime(){const now=localDateTimeParts();return {date:$('feedDate')?.value||now.date,time:$('feedTime')?.value||now.time};}
async function addRecord(type,extra={}){const p=selectedRecordDateTime();if(!p.date||!p.time||p.date>today()||(p.date===today()&&isFutureDateTime(p.date,p.time))){showToast('No puedes registrar una fecha u hora futura.');return;}const r={id:makeId(),babyId:activeBabyId,type,date:p.date,time:p.time,...extra};records.push(r);saveRecords();showToast(type==='pee'?'Pipí registrado 💧':type==='poop'?'Popó registrada 💩':type==='sleep'?'Sueño registrado 😴':type==='weight'?'Peso registrado ⚖️':type==='height'?'Talla registrada 📏':type==='medication'?'Medicamento registrado 💊':'Toma registrada 🍼');try{await syncAdd(r);}catch(e){showToast('Guardado local; no se pudo sincronizar: '+e.message);}}
async function addBabySubmit(e){e.preventDefault();try{const b=await apiRequest({action:'addBaby',token:sessionToken,name:$('babyName').value.trim(),birthDate:$('babyBirth').value,sex:$('babySex').value,heightCm:$('babyHeight').value});$('babyModal').hidden=true;$('babyForm').reset();activeBabyId=b.baby.id;localStorage.setItem('babyTrackerActiveBaby',activeBabyId);await refreshFamilyData();}catch(err){showToast(err.message);}}
async function logout(){try{await apiRequest({action:'logout',token:sessionToken});}catch(_){}sessionToken='';currentUser=null;babies=[];localStorage.removeItem('babyTrackerSession');localStorage.removeItem('babyTrackerFamilyCache');location.replace('login.html');}
function sorted(type){const types=Array.isArray(type)?type:[type];return records.filter(r=>!type||types.includes(r.type)).sort((a,b)=>eventDate(b)-eventDate(a));}
function latestOf(types){return records.filter(r=>types.includes(r.type)).sort((a,b)=>eventDate(b)-eventDate(a))[0]||null;}
function formatLastEvent(record){if(!record)return 'Sin registros';const d=eventDate(record),time=fmtTime(d);return record.date===today()?time:`${time} · ${d.toLocaleDateString(window.BabyTrackerI18n?.locale()||'es-CA',{day:'numeric',month:'short'})}`;}
function detailFor(r){if(r.type==='bottle')return `Biberón · ${formatOunces(Math.round(Number(r.ounces||0)*4))}`;if(r.type==='breast')return 'Pecho';if(r.type==='pee')return 'Pipí';if(r.type==='poop')return 'Popó';if(r.type==='sleep')return `Sueño · ${formatSleepDuration(r.durationHours??r.value??0)}`;if(r.type==='weight')return `Peso · ${formatWeight(r.weightKg??r.value??0)} kg`;if(r.type==='height')return `Longitud · ${Number(r.heightCm??r.value??0).toFixed(1)} cm`;return r.type;}
function dateLabel(r){return eventDate(r).toLocaleDateString(window.BabyTrackerI18n?.locale()||'es-CA',{day:'numeric',month:'short'});}
function renderRecent(target,type){const el=$(target);if(!el)return;const items=sorted(type).slice(0,3);el.innerHTML=items.length?items.map(r=>`<div class="recent-item"><strong>${detailFor(r)}</strong>${dateLabel(r)} · ${fmtTime(eventDate(r))}</div>`).join(''):'<div class="recent-item">Sin registros</div>';}
function getMonthlyChartData(){
  const now=new Date(),year=now.getFullYear(),month=now.getMonth(),totalDays=new Date(year,month+1,0).getDate();
  const days=[];
  for(let day=1;day<=totalDays;day++){
    const key=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    days.push({key,day,ounces:0,pee:0,poop:0,sleep:0,weight:null,weightTime:null});
  }
  const byDate=new Map(days.map(d=>[d.key,d]));
  records.forEach(r=>{
    const day=byDate.get(r.date);if(!day)return;
    if(r.type==='bottle')day.ounces+=Number(r.ounces||0);
    else if(r.type==='pee')day.pee++;
    else if(r.type==='poop')day.poop++;
    else if(r.type==='sleep')day.sleep+=Number(r.durationHours??r.value??0);
    else if(r.type==='weight'){
      const stamp=eventDate(r).getTime();
      if(day.weightTime===null||stamp>=day.weightTime){day.weight=Number(r.weightKg??r.value??0);day.weightTime=stamp;}
    }
  });
  return {days,year,month};
}
function renderMonthlyChart(){
  const el=$('monthlyChart');if(!el)return;
  const {days,year,month}=getMonthlyChartData();
  $('chartMonthLabel').textContent=new Date(year,month,1).toLocaleDateString(window.BabyTrackerI18n?.locale()||'es-CA',{month:'long',year:'numeric'});
  const series=[
    {key:'ounces',label:'Onzas',unit:'oz',color:'#8b59d0',mode:'zero'},
    {key:'pee',label:'Pipí',unit:'registros',color:'#399bd4',mode:'zero'},
    {key:'poop',label:'Popó',unit:'registros',color:'#d59a36',mode:'zero'},
    {key:'sleep',label:'Sueño',unit:'h',color:'#d94b55',mode:'zero'},
    {key:'weight',label:'Peso',unit:'kg',color:'#35a17e',mode:'range'}
  ];
  const W=Math.max(1000,days.length*34),H=340,left=48,right=24,top=24,bottom=48,plotW=W-left-right,plotH=H-top-bottom;
  const x=i=>left+(days.length<=1?plotW/2:i*plotW/(days.length-1));
  const y=v=>top+plotH-(v/100)*plotH;
  let svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Desarrollo diario de ${$('chartMonthLabel').textContent}, con líneas de onzas, pipí, popó, sueño y peso">`;
  [0,25,50,75,100].forEach(v=>{const yy=y(v);svg+=`<line x1="${left}" y1="${yy}" x2="${W-right}" y2="${yy}" class="monthly-chart-grid"/><text x="${left-10}" y="${yy+4}" text-anchor="end" class="monthly-chart-axis">${v}</text>`;});
  days.forEach((d,i)=>{svg+=`<text x="${x(i)}" y="${H-18}" text-anchor="middle" class="monthly-chart-day">${d.day}</text>`;});
  series.forEach(s=>{
    const present=days.map((d,i)=>({i,value:d[s.key]})).filter(p=>p.value!==null&&Number.isFinite(p.value));
    if(!present.length)return;
    let min=0,max=0;
    if(s.mode==='range'){
      min=Math.min(...present.map(p=>p.value));max=Math.max(...present.map(p=>p.value));
    }else max=Math.max(...present.map(p=>p.value));
    const scale=value=>s.mode==='range'?(max===min?50:((value-min)/(max-min))*100):(max===0?0:(value/max)*100);
    const points=present.map(p=>({...p,scaled:scale(p.value)}));
    if(points.length>1)svg+=`<polyline points="${points.map(p=>`${x(p.i)},${y(p.scaled)}`).join(' ')}" class="monthly-chart-line" stroke="${s.color}"/>`;
    points.forEach(p=>{
      const real=s.key==='ounces'?`${p.value.toFixed(1)} oz`:s.key==='sleep'?`${p.value.toFixed(1)} h`:s.key==='weight'?`${p.value.toFixed(1)} kg`:`${p.value} ${s.unit}`;
      const label=`Día ${days[p.i].day} · ${s.label}: ${real}`;
      svg+=`<circle cx="${x(p.i)}" cy="${y(p.scaled)}" r="5" fill="${s.color}" class="monthly-chart-point" tabindex="0" role="img" aria-label="${label}"><title>${label}</title></circle>`;
    });
  });
  svg+='</svg>';el.innerHTML=svg;
}
function renderCharts(){renderMonthlyChart();}

function renderQuickRecent(){
 const target=$('quickRecentList');if(!target)return;
 const icons={bottle:'🍼',breast:'🤱',pee:'💧',poop:'💩',sleep:'🌙',weight:'⚖️',height:'📏',medication:'💊'};
 const items=records.slice().sort((a,b)=>eventDate(b)-eventDate(a)).slice(0,5);
 target.innerHTML=items.length?items.map(r=>{
  const d=eventDate(r),label=detailFor(r),icon=icons[r.type]||'📝';
  return `<div class="quick-recent-row"><span class="quick-recent-icon">${icon}</span><span class="quick-recent-copy"><strong>${escapeHtml(label)}</strong><small>${dateLabel(r)}</small></span><time class="quick-recent-time">${fmtTime(d)}</time></div>`;
 }).join(''):'<p class="quick-empty">Todavía no hay registros.</p>';
}

function render(){const dayRecords=records.filter(r=>r.date===today());const bottles=dayRecords.filter(r=>r.type==='bottle'),breasts=dayRecords.filter(r=>r.type==='breast');$('bottleCount').textContent=bottles.length;$('breastCount').textContent=breasts.length;$('totalFeeds').textContent=bottles.length+breasts.length;const totalQuarterOz=bottles.reduce((sum,r)=>sum+Math.round(Number(r.ounces||0)*4),0);$('totalOunces').textContent=formatOunces(totalQuarterOz);$('peeCount').textContent=dayRecords.filter(r=>r.type==='pee').length;$('poopCount').textContent=dayRecords.filter(r=>r.type==='poop').length;renderRecent('recentFeeds',['bottle','breast']);renderRecent('recentSleeps','sleep');renderRecent('recentWeights','weight');renderRecent('recentLengths','height');renderQuickRecent();renderCharts();updateReminderStatus();renderHomeTimes();if($('recentMedicationRecords'))renderMedicationControls();}
function selectFeed(feed){selectedFeed=feed;document.querySelectorAll('.choice').forEach(button=>{const active=button.dataset.feed===feed;button.classList.toggle('active',active);button.setAttribute('aria-pressed',active?'true':'false');});$('amountSection').hidden=feed==='breast';$('saveFeed').textContent=feed==='breast'?'✓  Guardar toma de pecho':'✓  Guardar toma';}
function updateOunceDisplay(){const whole=Math.floor(selectedQuarterOunces/4),fraction=selectedQuarterOunces%4;$('ounceWholeSelect').value=String(whole);$('ounceFractionSelect').value=String(fraction);const fs=$('ounceFractionSelect');[...fs.options].forEach(o=>o.disabled=whole===10&&o.value!=='0');if(whole===10&&fraction!==0){selectedQuarterOunces=40;fs.value='0';}}
function updateOuncesFromMenus(){let whole=Number($('ounceWholeSelect').value),fraction=Number($('ounceFractionSelect').value);if(whole===10)fraction=0;selectedQuarterOunces=whole*4+fraction;updateOunceDisplay();}
function refreshDateTimeLimits(){const p=localDateTimeParts(),di=$('feedDate'),ti=$('feedTime');if(!di||!ti)return;di.max=p.date;if(di.value===p.date)ti.max=p.time;else ti.removeAttribute('max');}
function isFutureDateTime(d,t){return !!d&&!!t&&new Date(`${d}T${t}`)>new Date();}
$('useNow').onclick=setCurrentDateTime;document.querySelectorAll('.choice').forEach(b=>b.onclick=()=>selectFeed(b.dataset.feed));$('ounceWholeSelect').onchange=updateOuncesFromMenus;$('ounceFractionSelect').onchange=updateOuncesFromMenus;$('feedDate')?.addEventListener('change',refreshDateTimeLimits);$('feedTime')?.addEventListener('change',refreshDateTimeLimits);
$('saveFeed').onclick=async()=>{refreshDateTimeLimits();const d=$('feedDate').value,t=$('feedTime').value;if(!d||!t){showToast('Selecciona fecha y hora');return;}if(d>today()||isFutureDateTime(d,t)){showToast('No puedes seleccionar una fecha u hora futura');return;}const oz=selectedFeed==='bottle'?selectedQuarterOunces/4:null;const r={id:makeId(),babyId:activeBabyId,type:selectedFeed,date:d,time:t,ounces:oz};records.push(r);saveRecords();showToast('Toma registrada 🍼');try{await syncAdd(r);}catch(e){showToast('Guardado local; error al sincronizar ☁️');}setCurrentDateTime();};
$('quickPee').onclick=()=>addRecord('pee');$('quickPoop').onclick=()=>addRecord('poop');
$('quickBreast')?.addEventListener('click',()=>addRecord('breast'));
$('quickBottle')?.addEventListener('click',async()=>{const raw=prompt('¿Cuántas onzas tomó? (Ej. 4 o 3.5)','4');if(raw===null)return;const ounces=Number(raw.trim().replace(',','.'));if(!Number.isFinite(ounces)||ounces<=0||ounces>10.75){showToast('Introduce una cantidad válida de 0 a 10¾ oz');return;}await addRecord('bottle',{ounces});});
$('quickSleep')?.addEventListener('click',async()=>{const raw=prompt('¿Cuántas horas de sueño continuo? (Ej. 2.5)','2');if(raw===null)return;const durationHours=Number(raw.trim().replace(',','.'));if(!Number.isFinite(durationHours)||durationHours<=0||durationHours>24){showToast('Introduce una duración válida entre 0 y 24 horas');return;}await addRecord('sleep',{durationHours});});
$('quickWeight')?.addEventListener('click',async()=>{const raw=prompt('Peso en kilogramos (Ej. 5.25)','5.0');if(raw===null)return;const weightKg=Number(raw.trim().replace(',','.'));if(!Number.isFinite(weightKg)||weightKg<0.5||weightKg>30){showToast('Introduce un peso válido en kg');return;}await addRecord('weight',{weightKg});});
$('quickHeight')?.addEventListener('click',async()=>{const raw=prompt('Talla en centímetros (Ej. 52.5)','52.5');if(raw===null)return;const heightCm=Number(raw.trim().replace(',','.'));if(!Number.isFinite(heightCm)||heightCm<20||heightCm>150){showToast('Introduce una talla válida entre 20 y 150 cm');return;}await addRecord('height',{heightCm:Math.round(heightCm*10)/10});});
$('saveSleep').onclick=()=>{const hours=Number($('sleepHoursSelect').value),minutes=Number($('sleepMinutesSelect').value);const durationHours=hours+minutes/60;if(durationHours<=0){showToast('Selecciona una duración mayor que cero');return;}addRecord('sleep',{durationHours});};
$('saveWeight').onclick=()=>{const whole=Number($('weightWholeSelect').value),fraction=Number($('weightFractionSelect').value);if(!Number.isInteger(whole)||whole<1||whole>5||!Number.isInteger(fraction)||fraction<0||fraction>9){showToast('Selecciona un peso válido');return;}const value=whole+fraction/10;addRecord('weight',{weightKg:value});};
$('saveLength').onclick=()=>{const input=$('lengthCmInput'),value=Number(input.value);if(!input.value||!Number.isFinite(value)||value<20||value>150){showToast('Introduce una longitud válida entre 20 y 150 cm');return;}addRecord('height',{heightCm:Math.round(value*10)/10});input.value='';};
$('refreshHistory').onclick=()=>loadCloudRecords();
function setDrawer(open){const drawer=$('appDrawer'),backdrop=$('drawerBackdrop'),toggle=$('menuToggle');if(!drawer||!backdrop)return;drawer.classList.toggle('is-open',open);backdrop.hidden=!open;drawer.setAttribute('aria-hidden',String(!open));drawer.inert=!open;toggle?.setAttribute('aria-expanded',String(open));if(open)$('menuClose')?.focus();else toggle?.focus();}
function runMenuAction(action){setDrawer(false);const targets={history:'lastEvents',medication:'medicationDashboard',development:'monthlyDevelopment'};if(action==='privacy'){$('accountPrivacyBtn')?.click();return;}if(action==='logout'){$('logoutBtn')?.click();return;}if(action==='addBaby'){$('addBabyBtn')?.click();return;}if(action==='medication'){window.location.href='medicamentos.html';return;}const target=$(targets[action]);if(target)target.scrollIntoView({behavior:'smooth',block:'start'});}
$('menuToggle')?.addEventListener('click',()=>setDrawer(true));$('menuClose')?.addEventListener('click',()=>setDrawer(false));$('drawerBackdrop')?.addEventListener('click',()=>setDrawer(false));document.querySelectorAll('[data-menu-action]').forEach(btn=>btn.addEventListener('click',()=>runMenuAction(btn.dataset.menuAction)));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('appDrawer')?.classList.contains('is-open'))setDrawer(false);});
$('openMedicationPicker')?.addEventListener('click',()=>$('medicationPickerModal').hidden=false);$('closeMedicationPicker')?.addEventListener('click',()=>$('medicationPickerModal').hidden=true);$('medicationPickerModal')?.addEventListener('click',e=>{if(e.target===$('medicationPickerModal'))$('medicationPickerModal').hidden=true;});
function playAlarm(){try{const ctx=new (window.AudioContext||window.webkitAudioContext)();[0,1,2].forEach(i=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=i===1?880:660;gain.gain.setValueAtTime(.0001,ctx.currentTime+i*.42);gain.gain.exponentialRampToValueAtTime(.22,ctx.currentTime+i*.42+.03);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+i*.42+.32);osc.connect(gain);gain.connect(ctx.destination);osc.start(ctx.currentTime+i*.42);osc.stop(ctx.currentTime+i*.42+.34);});setTimeout(()=>ctx.close(),2200);}catch(e){console.warn('Audio no disponible',e);}}
function reminderInfo(){const last=latestOf(['bottle','breast']);if(!last)return null;const nextType=last.type==='breast'?'bottle':'breast';const due=new Date(eventDate(last).getTime()+2*60*60*1000);return {last,nextType,due};}
function updateReminderStatus(){const info=reminderInfo();const el=$('reminderStatus');if(el){el.textContent=info?`Próxima referencia: ${info.nextType==='breast'?'pecho':'biberón'} · ${fmtTime(info.due)}`:'Registra la primera toma para activar los recordatorios.';}}
function checkReminder(){const info=reminderInfo();if(!info||!$('reminderModal'))return;const key=info.last.id+':'+info.nextType;if(Date.now()>=info.due.getTime()&&reminderShownFor!==key){reminderShownFor=key;localStorage.setItem('babyReminderShown',key);const emoji=info.nextType==='breast'?'🤱':'🍼';$('reminderEmoji').textContent=emoji;$('reminderTitle').textContent='¡Hora de la siguiente toma!';$('reminderDescription').textContent=info.nextType==='breast'?'Han pasado 2 horas desde la última toma. La referencia siguiente es ofrecer pecho.':'Han pasado 2 horas desde la última toma. La referencia siguiente es ofrecer biberón.';$('reminderModal').hidden=false;playAlarm();}}
$('dismissReminder').onclick=()=>{$('reminderModal').hidden=true;};
function updateClock(){const n=new Date(),dateLabel=$('todayLabel'),clock=$('clock');if(dateLabel)dateLabel.textContent=fmtDate(n);if(clock)clock.textContent=fmtTime(n);refreshDateTimeLimits();checkReminder();checkMedicationReminders();}

// Nina: Apps Script validates the family session and provides all family baby profiles and records.
let babyAiHistory=[];
function addAiBubble(role,text,isError=false){const box=$('babyAiMessages'),el=document.createElement('div');el.className='ai-message '+role+(isError?' error':'');el.textContent=text;box.appendChild(el);box.scrollTop=box.scrollHeight;return el;}
function resetBabyAi(){babyAiHistory=[];const box=$('babyAiMessages');if(box)box.innerHTML='<div class="ai-message assistant">¡Hola! Soy Nina, tu compañera de Baby Tracker. Estoy aquí para ayudarte con el cuidado de tus bebés, la crianza y el bienestar familiar. También puedo consultar los registros de todos tus hijos. ¿En qué te puedo ayudar?</div>';if($('babyAiStatus'))$('babyAiStatus').textContent='Conversación nueva para tu familia.';}
async function sendBabyAi(e,options={}){e.preventDefault();const input=$('babyAiInput'),button=$('babyAiSend'),message=input.value.trim();if(!message)return;if(!sessionToken){addAiBubble('assistant','Inicia sesión para usar a Nina.',true);return;}const languageInstruction=window.BabyTrackerI18n?.language==='en'?'Answer in English. ':'Responde en español. ';const payloadMessage=languageInstruction+message;if(payloadMessage.length>700){addAiBubble('assistant',window.BabyTrackerI18n?.language==='en'?'Please shorten your question to fit the 700-character limit.':'Acorta la pregunta para respetar el límite de 700 caracteres.',true);return;}addAiBubble('user',message);input.value='';button.disabled=true;button.textContent='Pensando…';$('babyAiStatus').textContent=options.webSearch?'Nina está revisando los registros y consultando fuentes oficiales…':'Nina está consultando los datos familiares…';try{const result=await apiRequest({action:'chat',token:sessionToken,babyId:activeBabyId,message:payloadMessage,history:JSON.stringify(babyAiHistory.slice(-4)),webSearch:options.webSearch?'true':'false'});addAiBubble('assistant',result.answer);babyAiHistory.push({role:'user',content:message},{role:'assistant',content:result.answer});babyAiHistory=babyAiHistory.slice(-4);$('babyAiStatus').textContent='Respuesta de Nina.';}catch(err){addAiBubble('assistant','Nina no pudo conectarse: '+err.message,true);$('babyAiStatus').textContent='Comprueba tu conexión o inténtalo de nuevo en unos minutos.';}finally{button.disabled=false;button.textContent='Enviar ➤';input.focus();}}

// Atajos de preguntas: rellenan el cuadro para que la familia pueda personalizar antes de enviar.
document.querySelectorAll('[data-nina-prompt]').forEach(btn=>btn.addEventListener('click',()=>{const input=$('babyAiInput');input.value=btn.getAttribute('data-nina-prompt')||'';input.focus();}));

const savedReminder=localStorage.getItem('babyReminderShown');if(savedReminder)reminderShownFor=savedReminder;
$('babyAiForm')?.addEventListener('submit',sendBabyAi);
$('administerMedicationBtn')?.addEventListener('click',administerSelectedMedication);
$('enableMedicationNotifications')?.addEventListener('click',async()=>{if(!('Notification'in window)){showToast('Este navegador o WebView no admite notificaciones del sistema.');return;}try{const permission=await Notification.requestPermission();showToast(permission==='granted'?'Avisos del dispositivo activados.':'No se concedió permiso para notificaciones.');}catch(_){showToast('No se pudieron activar las notificaciones.');}});
$('medicationReminderDone')?.addEventListener('click',async()=>{const m=medications.find(x=>x.id===pendingMedicationReminderId);if(m){$('administerMedicationSelect').value=m.id;await administerSelectedMedication();}else $('medicationReminderModal').hidden=true;});
$('medicationReminderClose')?.addEventListener('click',()=>$('medicationReminderModal').hidden=true);$('babySelect')?.addEventListener('change',()=>resetBabyAi());$('showLogin').onclick=()=>setAuthMode('login');$('showRegister').onclick=()=>setAuthMode('register');$('authForm')?.addEventListener('submit',authSubmit);$('addBabyBtn').onclick=()=>{$('cancelBaby').hidden=false;$('babyModal').hidden=false;};$('cancelBaby').onclick=()=>{$('babyModal').hidden=true;};$('babyForm')?.addEventListener('submit',addBabySubmit);$('babySelect').onchange=async e=>{activeBabyId=e.target.value;localStorage.setItem('babyTrackerActiveBaby',activeBabyId);await refreshFamilyData();};$('logoutBtn').onclick=logout;
$('accountPrivacyBtn')?.addEventListener('click',openPrivacySettings);$('privacyModalClose')?.addEventListener('click',closePrivacySettings);$('chooseClearData')?.addEventListener('click',()=>choosePrivacyAction('cleardata'));$('chooseDeleteAccount')?.addEventListener('click',()=>choosePrivacyAction('deleteaccount'));function updatePrivacyConfirmButton(){$('executePrivacyAction').disabled=!pendingPrivacyAction||!$('privacyPasswordInput').value.trim();} $('privacyPasswordInput')?.addEventListener('input',updatePrivacyConfirmButton);$('executePrivacyAction')?.addEventListener('click',executePrivacyAction);$('cancelPrivacyAction')?.addEventListener('click',()=>{$('privacyConfirmPanel').hidden=true;pendingPrivacyAction='';});$('accountPrivacyModal')?.addEventListener('click',e=>{if(e.target===$('accountPrivacyModal'))closePrivacySettings();});
setAuthMode('login');setCurrentDateTime();selectFeed(selectedFeed);updateOunceDisplay();updateClock();setInterval(updateClock,15000);setInterval(()=>{renderHomeTimes();renderUpcomingTile();checkMedicationReminders();if(medications.length){const next=medications.map(m=>medicationNextDue(m)).filter(Boolean).sort((a,b)=>a-b)[0];const el=$('medicineTileTime');if(el)el.textContent=next?`Próxima: ${relativeTime(next)}`:'Sin programar';}},60000);setInterval(syncSharedFamilyUpdates,120000);
(async()=>{if(!sessionToken){if(isLoginPage()){showAuth();if(new URLSearchParams(location.search).get('accountDeleted')==='1')$('authMessage').textContent='Tu cuenta y sus datos fueron eliminados. Puedes crear una cuenta nueva.';return;}goToLogin();return;}const cacheShown=restoreFamilyCache();try{await refreshFamilyData();if(isLoginPage())location.replace(loginReturnTarget());}catch(e){if(isExpiredSessionError(e)){localStorage.removeItem('babyTrackerSession');localStorage.removeItem('babyTrackerFamilyCache');sessionToken='';if(isLoginPage()){showAuth();$('authMessage').textContent='Tu sesión expiró. Inicia sesión nuevamente.';}else goToLogin();return;}if(cacheShown){setSyncStatus('offline');return;}if(isLoginPage()){showAuth();$('authMessage').textContent='No pudimos verificar tu sesión por un problema de conexión. Tu sesión se conservó; vuelve a cargar la página para intentarlo otra vez.';}else{setSyncStatus('offline');showToast('No se pudo verificar la sesión. Se conservará y puedes volver a intentarlo.');}}})();

document.addEventListener('babytracker:languagechange',()=>{if(typeof render==='function'&&activeBabyId)render();if(typeof updateClock==='function')updateClock();});


// Abrir/cerrar la bandeja de Nina desde el botón superior.
document.querySelector('.nina-top-link')?.addEventListener('click',e=>{e.preventDefault();const card=$('babyAiCard');if(!card)return;card.classList.toggle('nina-open');if(card.classList.contains('nina-open')){card.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>$('babyAiInput')?.focus(),350);}});

// Barra flotante inferior: abre la página completa de Nina y lleva la pregunta para enviarla allí.
$('ninaQuickForm')?.addEventListener('submit',e=>{e.preventDefault();const quickInput=$('ninaQuickInput'),question=quickInput?.value.trim();if(!question)return;location.href='nina.html?q='+encodeURIComponent(question);});

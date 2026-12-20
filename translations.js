/* Baby Tracker bilingual UI: Spanish / English. No backend changes required. */
(() => {
  const KEY = 'babyTrackerLanguage';
  const dictionaries = {
    en: {
      'Control de la Bebé | Alimentación y Pañales':'Baby Tracker | Feeding & Diapers',
      'Control de la Bebé':'Baby Tracker',
      'Tu espacio familiar para cuidar y seguir el desarrollo de tus bebés.':'Your family space to care for and follow your babies’ development.',
      'Iniciar sesión':'Log in','Crear cuenta':'Create account','Nombre familiar':'Family name','Correo electrónico':'Email address','Contraseña':'Password','Entrar':'Log in',
      'Registro de alimentación y pañales':'Feeding & diaper tracking','Bebé activo':'Active baby','💊 Añadir medicamento':'💊 Add medication','＋ Añadir bebé':'＋ Add baby','Cerrar sesión':'Log out',
      '🍼 Registrar toma':'🍼 Record a feed','Fecha y hora':'Date & time','◉ Usar hora actual':'◉ Use current time','Alimentación':'Feeding','🍼 Biberón':'🍼 Bottle','🤱 Pecho':'🤱 Breast','Cantidad de leche':'Milk amount','oz enteras':'whole oz','fracción':'fraction','✓ Guardar toma':'✓ Save feed','✓  Guardar toma':'✓ Save feed','✓  Guardar toma de pecho':'✓ Save breastfeeding',
      'Registra la primera toma para activar los recordatorios.':'Record the first feed to activate reminders.','🚼 Registro rápido de pañales':'🚼 Quick diaper log','Registrar':'Record','Pipí':'Pee','Popó':'Poop','😴 Registrar sueño':'😴 Record sleep','Duración del sueño':'Sleep duration','horas':'hours','minutos':'minutes','✓ Guardar sueño':'✓ Save sleep','⚖️ Registrar peso':'⚖️ Record weight','Peso de la bebé':'Baby’s weight','kg enteros':'whole kg','décimas':'tenths','✓ Guardar peso':'✓ Save weight','📏 Registrar longitud':'📏 Record length','Longitud del bebé':'Baby’s length','cm':'cm','✓ Guardar longitud':'✓ Save length','En menores de 2 años se registra la longitud acostado.':'For children under 2, measure length lying down.',
      '📊 Registro diario':'📊 Daily summary','Biberones':'Bottles','Tomas de pecho':'Breastfeeds','Total de tomas':'Total feeds','Cantidad de onzas':'Total ounces','📋 Últimos registros':'📋 Recent records','🍼 Últimas 3 tomas':'🍼 Last 3 feeds','😴 Últimos 3 sueños':'😴 Last 3 sleep records','⚖️ Últimos 3 pesos':'⚖️ Last 3 weights','📏 Últimas 3 longitudes':'📏 Last 3 lengths','Sin registros':'No records yet',
      '💊 Medicamentos':'💊 Medications','Registra cada administración para que quede en el historial.':'Record each administration so it appears in the history.','🔔 Activar avisos':'🔔 Enable reminders','Gestionar medicamentos':'Manage medications','Medicamento':'Medication','Cargando medicamentos…':'Loading medications…','✓ Administrado':'✓ Given','Los avisos se calculan según la frecuencia registrada.':'Reminders are estimated from the saved frequency.','Todavía no hay administraciones registradas.':'No medication administrations recorded yet.',
      'Nina':'Nina','Tu compañera inteligente para el cuidado y seguimiento de tu familia':'Your intelligent companion for your family’s care and tracking','IA en la nube':'Cloud AI','🌐 Fuentes oficiales en evaluaciones':'🌐 Official sources in evaluations','¿En qué te puedo ayudar hoy?':'How can I help you today?','Consulto los registros familiares disponibles y te ayudo a entenderlos paso a paso.':'I review available family records and help you understand them step by step.','🍼 Alimentación':'🍼 Feeding','😴 Sueño':'😴 Sleep','📏 Crecimiento':'📏 Growth','🌱 Desarrollo':'🌱 Development',
      '¡Hola! Soy Nina. Puedo ayudarte con alimentación, sueño, pañales, crecimiento, desarrollo y bienestar familiar. También puedo revisar los registros de todos los bebés de tu cuenta.':'Hi! I’m Nina. I can help with feeding, sleep, diapers, growth, development, and family wellbeing. I can also review the records for all babies in your account.',
      'Seguimiento de tu bebé':'Your baby’s progress','Revisa cambios, datos faltantes y próximos pasos.':'Review changes, missing data, and next steps.','📈 Evaluar seguimiento':'📈 Evaluate progress','Enviar ➤':'Send ➤','Nina ofrece orientación educativa, no diagnósticos ni tratamientos. En las evaluaciones consulta primero fuentes oficiales (OMS, Canada.ca y CPS); si no encuentra información suficiente, lo indica y utiliza conocimientos generales. No calcula percentiles clínicos oficiales. Ante una urgencia, busca atención médica inmediatamente.':'Nina provides educational guidance, not diagnoses or treatment. During evaluations, she first consults official sources (WHO, Canada.ca, and CPS); if she cannot find enough information, she says so and uses general knowledge. She does not calculate official clinical percentiles. Seek medical care immediately in an emergency.','Inicia sesión para conversar con Nina.':'Log in to chat with Nina.','Resume las últimas tomas y los intervalos de alimentación de mi bebé.':'Summarize my baby’s recent feeds and feeding intervals.','Ayúdame a entender los registros de sueño recientes de mi bebé.':'Help me understand my baby’s recent sleep records.','¿Qué datos de crecimiento tengo registrados y cuáles me faltan?':'What growth data have I recorded, and what is missing?','¿Qué señales de desarrollo debería observar según la edad de mi bebé?':'What developmental signs should I look for at my baby’s age?','📈 Desarrollo del mes':'📈 Monthly development','Evolución diaria de todo el mes.':'Daily progress throughout the month.','↻ Actualizar datos':'↻ Refresh data','🍼 Onzas':'🍼 Ounces','💧 Pipí':'💧 Pee','💩 Popó':'💩 Poop','😴 Sueño':'😴 Sleep','⚖️ Peso':'⚖️ Weight','Cargando progreso…':'Loading progress…','Cada línea tiene su propia escala relativa para poder comparar las tendencias en una sola gráfica. Toca o pasa el cursor sobre los puntos para consultar el valor real de ese día. Las onzas corresponden a biberones; el peso solo aparece en los días con pesaje.':'Each line uses its own relative scale so trends can be compared in one chart. Tap or hover over points to see that day’s actual value. Ounces refer to bottle feeds; weight appears only on days when a measurement was recorded.',
      'Añadir bebé':'Add baby','Nombre':'Name','Fecha de nacimiento':'Date of birth','Sexo (opcional)':'Sex (optional)','Prefiero no indicar':'Prefer not to say','Niña':'Girl','Niño':'Boy','Otro':'Other','Estatura al nacer (cm, opcional)':'Length at birth (cm, optional)','Guardar bebé':'Save baby','Cancelar':'Cancel','Hora de alimentar':'Feeding time','Entendido':'Got it','Recordatorio de medicamento':'Medication reminder','Registrar administrado':'Record as given','Cerrar':'Close',
      'Escribe tu pregunta para Nina…':'Type your question for Nina…','Selector de cantidad de leche':'Milk amount selector','Onzas enteras':'Whole ounces','Fracción de onza':'Ounce fraction','Selector de duración del sueño':'Sleep duration selector','Horas de sueño':'Sleep hours','Selector de peso':'Weight selector','Kilogramos enteros':'Whole kilograms','Décimas de kilogramo':'Tenths of a kilogram','Gráfica mensual; desplaza horizontalmente para ver todos los días':'Monthly chart; scroll horizontally to see all days','Gráfica mensual':'Monthly chart','Categorías de la gráfica':'Chart categories','Medicamentos | Baby Tracker':'Medications | Baby Tracker','💊 Medicamentos':'💊 Medications','Registra las indicaciones que te haya dado el profesional de salud.':'Enter the instructions provided by your healthcare professional.','← Volver al inicio':'← Back to home','＋ Añadir medicamento':'＋ Add medication','Bebé':'Baby','Nombre del medicamento':'Medication name','Motivo':'Reason','Dosis indicada':'Prescribed dose','Cantidad':'Amount','Unidad':'Unit','gotas':'drops','tableta(s)':'tablet(s)','cápsula(s)':'capsule(s)','cucharadita(s)':'teaspoon(s)','otro':'other','Cada cuántas horas':'Every how many hours','Cada 4 horas':'Every 4 hours','Cada 6 horas':'Every 6 hours','Cada 8 horas':'Every 8 hours','Cada 12 horas':'Every 12 hours','Cada 24 horas':'Every 24 hours','Cada 48 horas':'Every 48 hours','Se guardará como:':'It will be saved as:','Introduce exactamente la dosis y frecuencia indicadas por el médico o farmacéutico. Baby Tracker no calcula ni recomienda dosis.':'Enter exactly the dose and frequency prescribed by the doctor or pharmacist. Baby Tracker does not calculate or recommend doses.','Guardar medicamento':'Save medication','Limpiar':'Clear','Medicamentos registrados':'Saved medications','Medicamentos asociados al bebé seleccionado.':'Medications associated with the selected baby.','Ej. Amoxicilina':'E.g. Amoxicillin','Ej. Infección (según indicación médica)':'E.g. Infection (as directed by a healthcare professional)','Ej. 3':'E.g. 3','Cargando…':'Loading…','Guardando…':'Saving…','Conectando…':'Connecting…','Pensando…':'Thinking…','Respuesta de Nina.':'Nina replied.','Conversación nueva para tu familia.':'New conversation for your family.','Nina está revisando los registros y consultando fuentes oficiales…':'Nina is reviewing the records and checking official sources…','Nina está consultando los datos familiares…':'Nina is reviewing family data…','Nina no pudo conectarse: ':'Nina could not connect: ','Comprueba tu conexión o inténtalo de nuevo en unos minutos.':'Check your connection or try again in a few minutes.','Selecciona fecha y hora':'Select a date and time','No puedes seleccionar una fecha u hora futura':'You cannot select a future date or time','Selecciona una duración mayor que cero':'Select a duration greater than zero','Selecciona un medicamento.':'Select a medication.','Administración registrada.':'Administration recorded.','Medicamento guardado correctamente.':'Medication saved successfully.','Medicamento guardado.':'Medication saved.','Medicamento eliminado.':'Medication deleted.','No se pudo conectar con Google Sheets.':'Could not connect to Google Sheets.','Google Sheets no está conectado':'Google Sheets is not connected.','Avisos del dispositivo activados.':'Device reminders enabled.','No se concedió permiso para notificaciones.':'Notification permission was not granted.','Este navegador o WebView no admite notificaciones del sistema.':'This browser or WebView does not support system notifications.','No se pudieron activar las notificaciones.':'Could not enable notifications.','Datos sincronizados ☁️':'Data synced ☁️','Pipí registrado 💧':'Pee recorded 💧','Popó registrado 💩':'Poop recorded 💩','Sueño registrado 😴':'Sleep recorded 😴','Peso registrado ⚖️':'Weight recorded ⚖️','Longitud registrada 📏':'Length recorded 📏','Toma registrada 🍼':'Feed recorded 🍼','Toma registrada':'Feed recorded','Guardado local; error al sincronizar ☁️':'Saved locally; sync error ☁️','No hay medicamentos registrados':'No medications saved','Todavía no hay medicamentos registrados para este bebé.':'No medications saved for this baby yet.','Inicia sesión en Baby Tracker antes de gestionar medicamentos.':'Log in to Baby Tracker before managing medications.','Primero añade un perfil de bebé en Baby Tracker.':'First add a baby profile in Baby Tracker.','¿Eliminar este medicamento de la lista? Los registros anteriores se conservarán.':'Delete this medication from the list? Previous records will be kept.',
      'Abrir menú':'Open menu','Cerrar menú':'Close menu','Menú principal':'Main menu','Baby Tracker':'Baby Tracker',
      '＋ Añadir bebé':'＋ Add baby','Últimos registros':'Recent records','Añadir medicamentos':'Add medications','Desarrollo del mes':'Monthly development',
      '¿Qué medicamento administraste?':'Which medication did you give?','Selecciona uno de los medicamentos registrados':'Select one of the saved medications','✓ Confirmar administración':'✓ Confirm administration','💊 Registrar medicamento administrado':'💊 Record medication given',
      'Cerrar':'Close','Cancelar':'Cancel','🔐 Cuenta y privacidad':'🔐 Account & privacy','↪':'↪'
      ,'⚙️ Cuenta y privacidad':'⚙️ Account & privacy'
      ,'Cuenta y privacidad':'Account & privacy'
      ,'Puedes borrar solamente los datos de tu familia o eliminar tu cuenta completa.':'You can erase only your family data or delete your entire account.'
      ,'🧹 Borrar solo mis datos':'🧹 Erase only my data'
      ,'Elimina todos los perfiles de bebés, registros, medicamentos e información familiar. Tu cuenta y correo seguirán existiendo para que puedas empezar de nuevo.':'Deletes all baby profiles, records, medications, and family information. Your account and email remain so you can start again.'
      ,'Borrar mis datos':'Erase my data'
      ,'🗑️ Eliminar mi cuenta':'🗑️ Delete my account'
      ,'Elimina tu cuenta y automáticamente borra también todos los perfiles, registros, medicamentos y sesiones asociados.':'Deletes your account and automatically erases all associated profiles, records, medications, and sessions.'
      ,'Eliminar mi cuenta':'Delete my account'
      ,'Confirmar eliminación':'Confirm deletion'
      ,'Este proceso es irreversible. No podrás recuperar la información eliminada.':'This process is irreversible. You will not be able to recover deleted information.'
      ,'Escribe ':'Type '
      ,'BORRAR DATOS':'DELETE DATA'
      ,'ELIMINAR CUENTA':'DELETE ACCOUNT'
      ,' para confirmar':' to confirm'
      ,'Eliminar cuenta definitivamente':'Permanently delete account'
      ,'Borrar todos mis datos':'Erase all my data'
      ,'Al continuar, tu cuenta será eliminada y también se borrarán automáticamente todos los datos familiares y las sesiones asociadas.':'If you continue, your account will be deleted and all family data and associated sessions will also be erased automatically.'
      ,'Al continuar, se borrarán todos los perfiles de bebés, registros y medicamentos de tu familia. Tu cuenta seguirá activa.':'If you continue, all baby profiles, records, and medications for your family will be erased. Your account will remain active.'
      ,'Eliminar cuenta y todos sus datos':'Delete account and all its data'
      ,'Procesando solicitud…':'Processing request…'
      ,'Tu cuenta y sus datos fueron eliminados.':'Your account and its data have been deleted.'
      ,'Todos los datos familiares fueron eliminados.':'All family data has been erased.'
      ,'No se pudo completar la operación.':'The operation could not be completed.'
      ,'Gestiona los datos de tu familia y tu cuenta.':'Manage your family data and account.'
      ,'Añade un perfil nuevo a tu familia.':'Add a new profile to your family.'
      ,'Consulta los registros recientes del bebé seleccionado.':'Review recent records for the selected baby.'
      ,'Selecciona un medicamento que ya registraste y confirma su administración.':'Select a medication you have already saved and confirm that it was given.'
      ,'Consulta el progreso registrado durante el mes actual.':'Review the progress recorded during the current month.'
      ,'Administrar catálogo de medicamentos →':'Manage medication list →'
    }
  };
  const reverse = Object.fromEntries(Object.entries(dictionaries.en).map(([es,en]) => [en,es]));
  let lang = localStorage.getItem(KEY) || 'es';
  const norm = s => String(s).replace(/\s+/g,' ').trim();
  function translateText(value, target=lang) {
    const raw = value, key = norm(value);
    const dict = target === 'en' ? dictionaries.en : reverse;
    if (dict[key]) return raw.replace(key, dict[key]);
    let out = raw;
    if (target === 'es') {
      const reversePatterns = [
        [/^Next estimated reminder: (.+) · (.+) · (.+)\.$/, 'Próximo aviso estimado: $1 · $2 · $3.'],
        [/^Next reference: (.+) · (.+)$/, 'Próxima referencia: $1 · $2'],
        [/^According to the schedule you entered, it is time to review the dose of (.+) \((.+)\)\. Follow the healthcare professional’s instructions\.$/, 'Según el horario que registraste, corresponde revisar la dosis de $1 ($2). Confirma la indicación del profesional de salud.'],
        [/^Please confirm that you gave (.+) \((.+)\)\.$/, '¿Confirmas que administraste $1 ($2)?'],
        [/^Could not save to Google Sheets: (.+)$/, 'No se pudo guardar en Google Sheets: $1'],
        [/^Enter a valid length between 20 and 150 cm$/, 'Introduce una longitud válida entre 20 y 150 cm'],
        [/^([0-9.]+) (ml|drops|mg|mcg|g|tablet\(s\)|capsule\(s\)|teaspoon\(s\)|other) \/ every (\d+) h$/, '$1 $2 / cada $3 h'],
        [/^Bottle · (.+)$/, 'Biberón · $1'],[/^Sleep · (.+)$/, 'Sueño · $1'],[/^Weight · (.+)$/, 'Peso · $1'],[/^Length · (.+)$/, 'Longitud · $1']
      ];
      for (const [re,repl] of reversePatterns) if (re.test(key)) return raw.replace(key,key.replace(re,repl));
    }
    if (target === 'en') {
      const patterns = [
        [/^Próximo aviso estimado: (.+) · (.+) · (.+)\.$/, 'Next estimated reminder: $1 · $2 · $3.'],
        [/^Próxima referencia: (.+) · (.+)$/, 'Next reference: $1 · $2'],
        [/^Según el horario que registraste, corresponde revisar la dosis de (.+) \((.+)\)\. Confirma la indicación del profesional de salud\.$/, 'According to the schedule you entered, it is time to review the dose of $1 ($2). Follow the healthcare professional’s instructions.'],
        [/^¿Confirmas que administraste (.+) \((.+)\)\?$/, 'Please confirm that you gave $1 ($2).'],
        [/^No se pudo guardar en Google Sheets: (.+)$/, 'Could not save to Google Sheets: $1'],
        [/^Google Sheets: (.+)$/, 'Google Sheets: $1'],
        [/^Medicamentos: (.+)$/, 'Medications: $1'],
        [/^Guardado local; no se pudo sincronizar: (.+)$/, 'Saved locally; could not sync: $1'],
        [/^Introduce una longitud válida entre 20 y 150 cm$/, 'Enter a valid length between 20 and 150 cm'],
        [/^Selecciona un peso válido$/, 'Select a valid weight'],
        [/^Han pasado 2 horas desde la última toma\. La referencia siguiente es ofrecer pecho\.$/, 'It has been 2 hours since the last feed. The next reference is to offer breastfeeding.'],
        [/^Han pasado 2 horas desde la última toma\. La referencia siguiente es ofrecer biberón\.$/, 'It has been 2 hours since the last feed. The next reference is to offer a bottle.'],
        [/^Biberón · (.+)$/, 'Bottle · $1'],[/^Sueño · (.+)$/, 'Sleep · $1'],[/^Peso · (.+)$/, 'Weight · $1'],[/^Longitud · (.+)$/, 'Length · $1']
      ];
      for (const [re,repl] of patterns) if (re.test(key)) return raw.replace(key,key.replace(re,repl));
    }
    return out;
  }
  function translateNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const original = node.nodeValue;
      const changed = translateText(original);
      if (changed !== original) node.nodeValue = changed;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    for (const attr of ['placeholder','title','aria-label','data-nina-prompt']) {
      if (node.hasAttribute(attr)) {
        const old = node.getAttribute(attr), next = translateText(old);
        if (next !== old) node.setAttribute(attr,next);
      }
    }
    for (const child of node.childNodes) { if (child.nodeType === Node.TEXT_NODE) translateNode(child); else if (child.nodeType === Node.ELEMENT_NODE) translateNode(child); }
  }
  function applyLanguage() {
    document.documentElement.lang = lang;
    document.title = translateText(lang === 'en' ? reverse[document.title] || document.title : document.title, lang);
    translateNode(document.body);
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => el.placeholder = tr(el.dataset.i18nPlaceholder));
    document.querySelectorAll('.language-switch button').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
    document.dispatchEvent(new CustomEvent('babytracker:languagechange',{detail:{language:lang}}));
  }
  function tr(key, params={}) {
    let result = lang === 'en' ? (dictionaries.en[key] || key) : (reverse[key] || key);
    for (const [k,v] of Object.entries(params)) result = result.replaceAll(`{${k}}`,v);
    return result;
  }
  function addSwitcher() {
    const hosts = [...document.querySelectorAll('.auth-card, .topbar, .medication-header')];
    if (!hosts.length) hosts.push(document.body);
    hosts.forEach(host => {
      if (host.querySelector(':scope > .language-switch')) return;
      const wrap = document.createElement('div'); wrap.className='language-switch'; wrap.setAttribute('aria-label','Language selector');
      wrap.innerHTML = '<button type="button" data-lang="es">ES</button><span>|</span><button type="button" data-lang="en">EN</button>';
      wrap.addEventListener('click', e => { const b=e.target.closest('button[data-lang]'); if(!b)return; lang=b.dataset.lang;localStorage.setItem(KEY,lang);applyLanguage(); });
      if (host.classList.contains('topbar')) host.insertBefore(wrap, host.querySelector('#menuToggle'));
      else host.appendChild(wrap);
    });
  }
  window.BabyTrackerI18n = { get language(){return lang;}, setLanguage(value){if(value!=='es'&&value!=='en')return;lang=value;localStorage.setItem(KEY,lang);applyLanguage();}, t:tr, locale(){return lang==='en'?'en-CA':'es-CA';} };
  document.addEventListener('DOMContentLoaded', () => { addSwitcher(); applyLanguage(); const observer=new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')translateNode(r.target);else for(const n of r.addedNodes)translateNode(n);}});observer.observe(document.body,{subtree:true,childList:true,characterData:true}); });
})();

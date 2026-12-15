(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const STORAGE_PREFIX = 'babyTrackerDevelopmentEvaluations_v1:';
  const button = $('evaluateDevelopmentBtn');
  if (!button) return;

  function selectedBabyName() {
    const select = $('babySelect');
    return select?.selectedOptions?.[0]?.textContent?.trim() || 'Bebé seleccionado';
  }

  function monthLabel() {
    return $('chartMonthLabel')?.textContent?.trim() || new Date().toLocaleDateString('es-CA', { month: 'long', year: 'numeric' });
  }

  function storageKey() {
    return STORAGE_PREFIX + (typeof activeBabyId !== 'undefined' ? activeBabyId : '');
  }

  function readHistory() {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey()) || '[]');
      return Array.isArray(value) ? value : [];
    } catch (_) {
      return [];
    }
  }

  function showResult(item) {
    const panel = $('developmentEvaluationResult');
    if (!panel || !item) return;
    $('developmentEvaluationMeta').textContent = `${item.babyName} · ${item.month} · Evaluada el ${item.createdAt}`;
    $('developmentEvaluationText').textContent = item.result;
    panel.hidden = false;
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderHistory() {
    const section = $('developmentEvaluationHistory');
    const list = $('developmentEvaluationHistoryList');
    if (!section || !list) return;
    const history = readHistory();
    list.replaceChildren();
    if (!history.length) {
      section.hidden = true;
      return;
    }
    section.hidden = false;
    history.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'development-history-item';
      const info = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = item.month || 'Evaluación mensual';
      const date = document.createElement('small');
      date.textContent = `Realizada el ${item.createdAt || 'fecha no disponible'}`;
      info.append(title, date);
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'development-history-open';
      open.textContent = 'Ver resultado';
      open.addEventListener('click', () => showResult(item));
      row.append(info, open);
      list.append(row);
    });
    if (!$('developmentEvaluationResult').hidden) {
      const latest = history[0];
      if (latest) showResult(latest);
    } else if (history[0]) {
      showResult(history[0]);
    }
  }

  // Apps Script rechaza preguntas de más de 700 caracteres.
  // Esta instrucción se envía directamente a Nina y nunca se añade al chat visible.
  function evaluationPrompt(babyName, month) {
    return `Evalúa el desarrollo de ${babyName} en ${month}, usando solo sus datos de Baby Tracker. Resume tendencias observables; para peso o longitud exige al menos 2 mediciones fechadas. Señala datos faltantes, inconsistencias y que recibes como máximo 30 registros recientes. Consulta primero OMS, Canada.ca y CPS; cita solo fuentes realmente encontradas y separa datos, fuentes y conocimiento general. No inventes percentiles, puntuaciones Z, diagnósticos ni conclusiones clínicas. Si faltan datos, dilo. Cierra con qué registrar y qué preguntar al pediatra.`;
  }

  async function evaluateDevelopment() {
    if (typeof sessionToken === 'undefined' || !sessionToken || typeof activeBabyId === 'undefined' || !activeBabyId) {
      $('developmentEvaluationStatus').textContent = 'Inicia sesión y selecciona un bebé para realizar la evaluación.';
      return;
    }
    if (typeof apiRequest !== 'function') {
      $('developmentEvaluationStatus').textContent = 'No está disponible la conexión con Nina en esta página.';
      return;
    }

    const babyName = selectedBabyName();
    const month = monthLabel();
    const message = (window.BabyTrackerI18n?.language === 'en' ? 'Answer in English. ' : 'Responde en español. ') + evaluationPrompt(babyName, month);
    if (message.length > 700) {
      $('developmentEvaluationStatus').textContent = `La instrucción de evaluación supera el límite de 700 caracteres (${message.length}). No se envió a Nina.`;
      return;
    }
    button.disabled = true;
    button.textContent = 'Nina está evaluando…';
    $('developmentEvaluationStatus').textContent = `Nina está revisando los registros de ${babyName} y consultando primero fuentes oficiales. Puede tardar unos segundos.`;
    $('developmentEvaluationResult').hidden = true;

    try {
      const answer = await apiRequest({
        action: 'chat',
        token: sessionToken,
        babyId: activeBabyId,
        message,
        history: '[]',
        webSearch: 'true'
      });
      const item = {
        babyId: activeBabyId,
        babyName,
        month,
        createdAt: new Date().toLocaleString('es-CA', { dateStyle: 'medium', timeStyle: 'short' }),
        result: String(answer.answer || 'Nina no devolvió un resultado.')
      };
      const history = readHistory();
      history.unshift(item);
      localStorage.setItem(storageKey(), JSON.stringify(history.slice(0, 12)));
      $('developmentEvaluationStatus').textContent = 'Evaluación completada. El resultado quedó guardado en el historial de este dispositivo.';
      showResult(item);
      renderHistory();
    } catch (error) {
      $('developmentEvaluationStatus').textContent = `No se pudo completar la evaluación: ${error.message || 'error de conexión'}. Inténtalo de nuevo.`;
    } finally {
      button.disabled = false;
      button.textContent = '📈 Evaluar desarrollo';
    }
  }

  button.addEventListener('click', evaluateDevelopment);
  $('babySelect')?.addEventListener('change', () => {
    $('developmentEvaluationResult').hidden = true;
    $('developmentEvaluationStatus').textContent = 'Bebé cambiado. Puedes evaluar el desarrollo de este perfil.';
    renderHistory();
  });

  const app = $('appShell');
  if (app) {
    const observer = new MutationObserver(() => {
      if (!app.hidden) {
        renderHistory();
        observer.disconnect();
      }
    });
    observer.observe(app, { attributes: true, attributeFilter: ['hidden'] });
    if (!app.hidden) renderHistory();
  }
})();

(() => {
  'use strict';

  const page = document.documentElement.dataset.page;
  if (!page) return;

  const $ = id => document.getElementById(id);
  const targets = {
    baby: 'babyModal',
    account: 'accountPrivacyModal',
    history: 'lastEvents',
    development: 'monthlyDevelopment'
  };

  function renderRegisteredBabies() {
    if (page !== 'baby') return;
    const list = $('registeredBabiesList');
    const selector = $('babySelect');
    if (!list || !selector) return;

    const options = Array.from(selector.options).filter(option => option.value);
    if (!options.length) {
      list.innerHTML = '<p class="empty-state">Todavía no hay bebés registrados.</p>';
      return;
    }

    list.innerHTML = options.map(option => {
      const isActive = option.value === selector.value;
      const safeName = option.textContent.replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);
      return `<div class="recent-item baby-registered-item"><strong>${safeName}</strong>${isActive ? '<span class="baby-active-badge">Bebé activo</span>' : ''}</div>`;
    }).join('');
  }

  function showDedicatedPage() {
    const app = $('appShell');
    if (!app || app.hidden) return;

    const targetId = targets[page];
    const target = targetId ? $(targetId) : null;
    if (!target) {
      console.error(`Baby Tracker: no se encontró el contenido de la página "${page}".`);
      return;
    }

    document.body.classList.add('page-view', `page-${page}`);

    if (page === 'baby' || page === 'account') {
      target.hidden = false;
      target.classList.add('dedicated-page-panel');

      if (page === 'baby') {
        $('cancelBaby')?.addEventListener('click', () => {
          window.location.href = 'index.html';
        }, { once: true });
      } else {
        $('privacyModalClose')?.addEventListener('click', () => {
          window.location.href = 'index.html';
        }, { once: true });
      }
    }

    const heading = document.querySelector('.dedicated-page-heading h2');
    if (heading) document.title = `Baby Tracker · ${heading.textContent.trim()}`;
  }

  const app = $('appShell');
  if (app) {
    const observer = new MutationObserver(showDedicatedPage);
    observer.observe(app, { attributes: true, attributeFilter: ['hidden'] });
  }

  showDedicatedPage();
  renderRegisteredBabies();

  const babySelector = $('babySelect');
  if (babySelector) {
    babySelector.addEventListener('change', renderRegisteredBabies);
    const babiesObserver = new MutationObserver(renderRegisteredBabies);
    babiesObserver.observe(babySelector, { childList: true, subtree: true });
  }

  window.addEventListener('babytracker:languagechange', showDedicatedPage);
})();

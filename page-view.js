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
  window.addEventListener('babytracker:languagechange', showDedicatedPage);
})();

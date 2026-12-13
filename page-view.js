(() => {
  const page = document.documentElement.dataset.page;
  if (!page) return;
  const $ = id => document.getElementById(id);
  const showPage = () => {
    const app = $('appShell');
    if (!app || app.hidden) return;
    const targets = {
      account: 'accountPrivacyModal',
      baby: 'babyModal',
      history: 'lastEvents',
      medication: 'medicationDashboard',
      development: 'monthlyDevelopment'
    };
    const target = $(targets[page]);
    if (page === 'account' || page === 'baby') {
      target.hidden = false;
      target.classList.add('dedicated-page-panel');
      if (page === 'baby') $('cancelBaby')?.addEventListener('click', () => { location.href = 'index.html'; }, { once: true });
      if (page === 'account') $('privacyModalClose')?.addEventListener('click', () => { location.href = 'index.html'; }, { once: true });
    }
    if (page === 'medication') {
      $('openMedicationPicker')?.addEventListener('click', () => {
        const modal = $('medicationPickerModal');
        if (modal) modal.hidden = false;
      });
    }
    document.body.classList.add('page-view', `page-${page}`);
    document.title = `Baby Tracker · ${document.querySelector('.dedicated-page-heading h2')?.textContent || ''}`;
  };
  const observer = new MutationObserver(showPage);
  observer.observe($('appShell') || document.body, { attributes: true, attributeFilter: ['hidden'] });
  showPage();
  if (page === 'history' || page === 'development' || page === 'medication') {
    window.addEventListener('babytracker:languagechange', showPage);
  }
})();

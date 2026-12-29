// Bilingual interface using the URL, without cookies or persistent browser storage.
(function () {
  'use strict';
  var root = document.documentElement;
  var meta = document.querySelector('meta[name="description"]');
  function applyLanguage(language, updateURL) {
    if (language !== 'de' && language !== 'en') language = 'de';
    root.lang = language;
    var heading = document.querySelector('[data-title-' + language + ']');
    if (heading) document.title = heading.getAttribute('data-title-' + language);
    if (meta && meta.hasAttribute('data-' + language)) {
      meta.setAttribute('content', meta.getAttribute('data-' + language));
    }
    document.querySelectorAll('[data-set-lang]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.setLang === language));
    });
    document.querySelectorAll('[data-label-' + language + ']').forEach(function (element) {
      element.setAttribute('aria-label', element.getAttribute('data-label-' + language));
    });
    document.querySelectorAll('[data-language-link]').forEach(function (link) {
      var target = new URL(link.href, location.href);
      target.searchParams.set('lang', language);
      link.href = target.href;
    });
    if (updateURL) {
      var url = new URL(location.href);
      url.searchParams.set('lang', language);
      history.replaceState(null, '', url);
    }
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (button) {
    button.addEventListener('click', function () { applyLanguage(button.dataset.setLang, true); });
  });
  applyLanguage(root.lang, false);

  // The documented career starts in January 2008; the displayed count rolls
  // over in January. Keep meaningful static fallbacks for non-JS visitors.
  var year = Number(new Intl.DateTimeFormat('en-GB', {
    year: 'numeric', timeZone: 'Europe/Berlin'
  }).format(new Date()));
  var copyright = year > 2026 ? '2026–' + year : '2026';
  document.querySelectorAll('[data-copyright-year]').forEach(function (element) {
    element.textContent = copyright;
  });
  document.querySelectorAll('[data-experience-years]').forEach(function (element) {
    element.textContent = Math.max(18, year - 2008) + '+';
  });
})();

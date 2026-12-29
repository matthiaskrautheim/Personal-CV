// Resolve the language before the first paint. No cookies or browser storage.
(function () {
  'use strict';
  var requested = new URLSearchParams(location.search).get('lang');
  var language = requested === 'de' || requested === 'en'
    ? requested
    : ((navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en');
  document.documentElement.lang = language;
})();

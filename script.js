// Language toggle: no cookies, only a remembered choice in localStorage (if available).
(function () {
  var root = document.documentElement;
  var meta = document.querySelector('meta[name="description"]');
  var titles = {
    de: 'Matthias Krautheim · IT Business Leadership · Life Sciences',
    en: 'Matthias Krautheim · IT Business Leadership · Life Sciences'
  };
  function apply(l) {
    root.lang = l;
    document.title = titles[l];
    if (meta) meta.setAttribute('content', meta.getAttribute('data-' + l));
    try { localStorage.setItem('lang', l); } catch (e) {}
    var url = new URL(location.href);
    url.searchParams.set('lang', l);
    history.replaceState(null, '', url);
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { apply(b.getAttribute('data-set-lang')); });
  });
  if (meta) meta.setAttribute('content', meta.getAttribute('data-' + root.lang));
})();

/* Afix modules/logos.js: .reviews_logos: de logorij "Vertrouwd door" onder Reviews wisselt telkens één logo. Geladen door site.js; init(container, a) start de module, de teruggegeven functie ruimt hem op. */
export function init(container, a) {
  var each = a.each, reduce = a.reduce, listen = a.listen, withGsap = a.withGsap, undo = a.undo, watch = a.watch;

  /* Zoals Osmo Logo Wall Cycle (osmo-logo-wall-cycle.webflow.io), maar op één rij: 5 plekken, 4 op tablet en 3 op mobiel. De
     andere logo's wachten op een stapel en komen om de beurt op een plek in een vaste, gehusselde volgorde; het logo dat
     weggaat, gaat achteraan de stapel. Timing en beweging uit Osmo: elke 1,5 s een wissel van 0,9 s (expo.inOut), het oude
     logo gaat een halve hoogte omhoog en vervaagt, het nieuwe komt 0,1 s later van een halve hoogte eronder. Bij reduced
     motion alleen vervagen. Buiten beeld of in een andere tab staat hij stil. Zijn er niet meer logo's dan plekken, of
     draait site.js niet, dan blijft de rij zoals in Webflow (op mobiel twee kolommen). */
  var tablet = window.matchMedia('(max-width: 991px)'), mobile = window.matchMedia('(max-width: 767px)');
  function places() { return mobile.matches ? 3 : tablet.matches ? 4 : 5; }
  function shuffle(list) {
    var b = list.slice();
    for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  }

  each('.reviews_logos', function (list) {
    var items = [].slice.call(list.children), logos = items.map(function (item) { return item.querySelector('img'); });
    if (!items.length || logos.some(function (logo) { return !logo || logo.parentNode.children.length > 1; })) return;
    var lazy = logos.map(function (logo) { return logo.getAttribute('loading'); });
    // De logo's op de stapel hangen niet in de pagina: zonder eager laadt een lazy foto daar nooit
    logos.forEach(function (logo) { logo.setAttribute('loading', 'eager'); });
    undo(function () {
      logos.forEach(function (logo, i) { if (lazy[i] === null) logo.removeAttribute('loading'); else logo.setAttribute('loading', lazy[i]); });
    });

    withGsap(function (gsap) {
      var n = 0, pool = [], order = [], turn = 0, timer = null, seen = false;
      var parts = [list].concat(items, logos), styles = parts.map(function (el) { return el.getAttribute('style'); });

      // Terug naar de rij uit Webflow: elk logo in zijn eigen vak, met de inline stijl van voor de module
      function restore() {
        if (timer) timer.kill();
        timer = null;
        gsap.killTweensOf(logos);
        // clearProps ook voor GSAP zelf: die onthoudt de laatste yPercent, en dan sprong een logo bij zijn volgende wissel
        gsap.set(logos, { clearProps: 'all' });
        items.forEach(function (item, i) {
          while (item.firstChild) item.removeChild(item.firstChild);
          item.appendChild(logos[i]);
        });
        parts.forEach(function (el, i) { if (styles[i] === null) el.removeAttribute('style'); else el.setAttribute('style', styles[i]); });
      }

      function setup() {
        restore();
        n = places();
        if (logos.length <= n) return;
        // Eén rij: de vakken delen de breedte, en in een vak liggen het oude en nieuwe logo tijdens een wissel op elkaar
        list.style.flexWrap = 'nowrap';
        items.forEach(function (item, i) {
          if (i >= n) { item.style.display = 'none'; return; }
          Object.assign(item.style, { display: 'grid', placeItems: 'center', flex: '1 1 0%', minWidth: '0' });
        });
        logos.forEach(function (logo) { logo.style.gridArea = '1 / 1'; });
        items.slice(n).forEach(function (item) { item.removeChild(item.firstChild); });
        pool = shuffle(logos.slice(n));
        order = shuffle(items.slice(0, n));
        turn = 0;
        timer = gsap.delayedCall(1.5, tick);
        run();
      }

      function tick() {
        swap();
        timer = gsap.delayedCall(1.5, tick);
        run();
      }

      function swap() {
        var item = order[turn++ % n];
        if (item.children.length > 1 || !pool.length) return;
        var current = item.firstElementChild, incoming = pool.shift(), move = reduce.matches ? 0 : 50;
        gsap.set(incoming, { yPercent: move, autoAlpha: 0 });
        item.appendChild(incoming);
        gsap.to(current, {
          yPercent: -move, autoAlpha: 0, duration: 0.9, ease: 'expo.inOut',
          onComplete: function () { item.removeChild(current); pool.push(current); }
        });
        gsap.to(incoming, { yPercent: 0, autoAlpha: 1, duration: 0.9, delay: 0.1, ease: 'expo.inOut' });
      }

      // Alleen lopen als de rij in beeld is en de tab zichtbaar
      function run() { if (timer) timer.paused(!seen || document.hidden); }
      watch(new IntersectionObserver(function (entries) { seen = entries[0].isIntersecting; run(); })).observe(list);
      listen(document, 'visibilitychange', run);
      listen(tablet, 'change', setup);
      listen(mobile, 'change', setup);
      setup();
      undo(restore);
    });
  });

  return a.clean;
}

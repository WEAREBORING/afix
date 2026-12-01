/* Afix modules/kaarten.js: hovers: data-a-expertise, data-a-card, data-a-hover en de contactbalk (.contact_details). Geladen door site.js; init(container, a) start de module, de teruggegeven functie ruimt hem op. */
export function init(container, a) {
  var reduce = a.reduce, listen = a.listen, withGsap = a.withGsap, num = a.num;

  /* data-a-expertise (Item - Expertise): hover op een expertisekaart, alleen desktop met muis, en bij toetsenbordfocus
     op de kaartlink. expertise-card_link wordt signaalgeel (surface/accent) en de pijl (expertise-card_arrow, op desktop
     onzichtbaar in de class) schuift in beeld. Labels en tekst blijven staan, zoals in Figma. */
  var expertiseCards = container.querySelectorAll('[data-a-expertise]');
  if (expertiseCards.length) withGsap(function (gsap) {
    var desktop = window.matchMedia('(hover: hover) and (min-width: 992px)');
    function rem(n) { return n * parseFloat(getComputedStyle(document.documentElement).fontSize); }
    [].forEach.call(expertiseCards, function (card) {
      var link = card.querySelector('.expertise-card_link'), arrow = card.querySelector('.expertise-card_arrow');
      if (!link) return;
      var on = false, rest;
      function show() {
        if (on) return;
        on = true;
        var t = reduce.matches ? 0 : 1;
        rest = rest || getComputedStyle(link).backgroundColor;
        gsap.to(link, { backgroundColor: getComputedStyle(link).getPropertyValue('--_theme---surface--accent'), duration: 0.35 * t, ease: 'power2.out', overwrite: true });
        if (arrow) gsap.hoverIn(arrow, { x: -rem(0.5) * t }, { opacity: 1, x: 0, duration: 0.4 * t, delay: 0.06 * t, ease: 'power3.out', overwrite: true });
      }
      function hide() {
        if (!on) return;
        on = false;
        gsap.hoverOut(link, { backgroundColor: rest }, 'backgroundColor');
        if (arrow) gsap.hoverOut(arrow, { opacity: 0, x: -rem(0.5) }, 'opacity,transform');
      }
      listen(card, 'mouseenter', function () { if (desktop.matches) show(); });
      listen(card, 'mouseleave', hide);
      listen(card, 'focusin', function (e) { if (e.target.matches(':focus-visible')) show(); });
      listen(card, 'focusout', hide);
    });
  });

  /* data-a-card (kenniskaarten): hover op een kennis-kaart, alleen desktop met muis, en bij toetsenbordfocus op de kaartlink.
     Fotokaart (Figma 1082:8121): de foto (kennis-card_image) zoomt iets in vanaf de onderkant en rechtsonder in de foto
     schuift de witte pijlknop (kennis-card_pijl) in beeld; label, datum en titel blijven staan.
     Toolkaart (Figma 935:8845): het witte vlak (kennis-tool_body) wordt signaalgeel (surface/accent), het gevulde label
     (variant Label) iets donkerder (de kleur van border/subtle), en de datum (kennis-card_date) maakt plaats voor de
     pijlknop (kennis-card_arrow). Na het teruggaan neemt de class het weer over. */
  var kennisCards = container.querySelectorAll('[data-a-card]');
  if (kennisCards.length) withGsap(function (gsap) {
    var desktop = window.matchMedia('(hover: hover) and (min-width: 992px)');
    function rem(n) { return n * parseFloat(getComputedStyle(document.documentElement).fontSize); }
    // Een variabele als rgba-waarde, zodat GSAP ernaartoe kan tweenen
    function colorOf(el, name) {
      var probe = document.createElement('i');
      probe.style.color = getComputedStyle(el).getPropertyValue(name);
      el.appendChild(probe);
      var c = getComputedStyle(probe).color;
      el.removeChild(probe);
      return c;
    }
    [].forEach.call(kennisCards, function (card) {
      var img = card.querySelector('.kennis-card_image'), surface = card.querySelector('.kennis-tool_body');
      var arrow = card.querySelector('.kennis-card_pijl, .kennis-card_arrow');
      // Alleen op de toolkaart staat de pijl op de plek van de datum; op de fotokaart blijft de datum staan
      var date = surface && card.querySelector('.kennis-card_date');
      var labels = surface ? [].filter.call(card.querySelectorAll('.tag'), function (t) { var bg = getComputedStyle(t).backgroundColor; return bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)'; }) : [];
      var on = false, rest;
      function show() {
        if (on) return;
        on = true;
        // Reduced motion: wel tonen, maar direct en zonder zoom of verschuiving
        var t = reduce.matches ? 0 : 1;
        if (surface) {
          if (!rest) rest = { surface: getComputedStyle(surface).backgroundColor, labels: labels.map(function (l) { return getComputedStyle(l).backgroundColor; }) };
          gsap.to(surface, { backgroundColor: colorOf(card, '--_theme---surface--accent'), duration: 0.3 * t, ease: 'power2.out', overwrite: 'auto' });
          if (labels.length) gsap.to(labels, { backgroundColor: colorOf(card, '--_theme---border--subtle'), duration: 0.3 * t, ease: 'power2.out', overwrite: true });
        }
        if (img && t) gsap.to(img, { scale: 1.03, transformOrigin: '50% 100%', duration: 0.8, ease: 'expo.out', overwrite: true });
        if (date) gsap.to(date, { opacity: 0, duration: 0.2 * t, ease: 'power2.out', overwrite: true });
        if (arrow) gsap.hoverIn(arrow, { x: -rem(0.5) * t }, { opacity: 1, x: 0, duration: 0.4 * t, delay: 0.06 * t, ease: 'power2.out', overwrite: true });
      }
      function hide() {
        if (!on) return;
        on = false;
        if (surface) {
          gsap.hoverOut(surface, { backgroundColor: rest.surface, overwrite: 'auto' }, 'backgroundColor');
          labels.forEach(function (l, i) { gsap.hoverOut(l, { backgroundColor: rest.labels[i] }, 'backgroundColor'); });
        }
        if (img) gsap.hoverOut(img, { scale: 1, duration: 0.6 }, 'transform,transformOrigin');
        // De datum staat op de plek van de pijl: eerst de pijl weg, dan pas de datum terug
        if (arrow) gsap.hoverOut(arrow, { opacity: 0, x: -rem(0.5), duration: 0.3 }, 'opacity,transform');
        if (date) gsap.hoverOut(date, { opacity: 1, duration: 0.3, delay: 0.2 }, 'opacity');
      }
      listen(card, 'mouseenter', function () { if (desktop.matches) show(); });
      listen(card, 'mouseleave', hide);
      listen(card, 'focusin', function (e) { if (e.target.matches(':focus-visible')) show(); });
      listen(card, 'focusout', hide);
    });
  });

  /* data-a-hover: hover-animatie met GSAP, alleen op desktop met muis.
     data-a-hover op het element waar je overheen gaat; kinderen met data-a-hover-x en/of -y (rem, px of %) en/of
     data-a-hover-scale bewegen mee. Duur in seconden: data-a-hover-duration (standaard 0.6) en -duration-out (0.4, zacht in en uit).
     Na het teruggaan neemt de class de stijl weer over (clearProps). */
  var hovers = container.querySelectorAll('[data-a-hover]');
  if (hovers.length) withGsap(function (gsap) {
    var desktop = window.matchMedia('(hover: hover) and (min-width: 992px)');
    function axis(t, name, vars) {
      var v = t.getAttribute('data-a-hover-' + name);
      if (v === null) return;
      var pct = /%$/.test(v);
      vars[name] = pct ? 0 : v;
      vars[name + 'Percent'] = pct ? parseFloat(v) : 0;
    }
    [].forEach.call(hovers, function (trigger) {
      var targets = [].filter.call(trigger.querySelectorAll('[data-a-hover-x], [data-a-hover-y], [data-a-hover-scale]'), function (t) {
        return t.closest('[data-a-hover]') === trigger;
      });
      if (!targets.length) return;
      listen(trigger, 'mouseenter', function () {
        if (!desktop.matches || reduce.matches) return;
        targets.forEach(function (t) {
          // Ruststand uit de class (ook een translate in %) onthouden, zodat het terugkeren klopt
          if (!t._hoverRest) t._hoverRest = { x: gsap.getProperty(t, 'x'), y: gsap.getProperty(t, 'y'), xPercent: gsap.getProperty(t, 'xPercent'), yPercent: gsap.getProperty(t, 'yPercent'), scale: gsap.getProperty(t, 'scale') };
          var vars = { duration: num(t, 'data-a-hover-duration', 0.6), ease: 'expo.out', overwrite: true };
          axis(t, 'x', vars);
          axis(t, 'y', vars);
          if (t.hasAttribute('data-a-hover-scale')) vars.scale = num(t, 'data-a-hover-scale', 1);
          gsap.to(t, vars);
        });
      });
      listen(trigger, 'mouseleave', function () {
        targets.forEach(function (t) {
          var rest = t._hoverRest;
          if (!rest) return;
          gsap.to(t, { x: rest.x, y: rest.y, xPercent: rest.xPercent, yPercent: rest.yPercent, scale: rest.scale, duration: num(t, 'data-a-hover-duration-out', 0.4), ease: 'sine.inOut', overwrite: true,
            onComplete: function () { gsap.set(t, { clearProps: 'transform' }); t._hoverRest = null; } });
        });
      });
    });
  });

  /* .contact_details (Section - Contact): hover op een vak met een link (Item - Contactgegeven met Toon link), zoals de kaarten
     in het navmenu (site.js, data-a-nav): geel vlak, donkere tekst, rechtsboven schuift de pijl (contact-detail_pijl) in en de
     andere vakken dimmen. Alleen met muis, en bij toetsenbordfocus op de link. Een vak zonder link (KvK, BTW) zet alles terug. */
  a.each('.contact_details', function (bar) {
    var vakken = [].slice.call(bar.querySelectorAll('.contact-detail'));
    if (!vakken.some(function (v) { return v.querySelector('.contact-detail_link'); })) return;
    withGsap(function (gsap) {
      var mouse = window.matchMedia('(hover: hover)'), active = null;
      function css(name) { return getComputedStyle(bar).getPropertyValue(name).trim(); }
      function rem(n) { return n * parseFloat(getComputedStyle(document.documentElement).fontSize); }
      function tekst(v) { return [].slice.call(v.querySelectorAll('.contact-detail_label, .contact-detail_value')); }
      // De kleuren uit de classes, om naar terug te tweenen
      var rust = new Map();
      vakken.forEach(function (v) { tekst(v).forEach(function (el) { rust.set(el, getComputedStyle(el).color); }); });
      function set(vak) {
        if (vak === active) return;
        active = vak;
        var t = reduce.matches ? 0 : 1, accent = css('--_theme---surface--accent'), contrast = css('--_theme---action--contrast');
        // Doorzichtig geel: het vlak vervaagt daarvandaan, niet vanuit doorzichtig zwart (dat geeft een vale tussenkleur)
        var clear = 'rgba(' + gsap.utils.splitColor(accent).slice(0, 3).join(',') + ',0)';
        var pace = vak ? { duration: 0.35 * t, ease: 'power2.out' } : { duration: 0.4 * t, ease: 'sine.inOut' };
        vakken.forEach(function (v) {
          var on = v === vak, dim = !!vak && !on, els = tekst(v), pijl = v.querySelector('.contact-detail_pijl');
          function done(el, props) { return vak ? null : function () { gsap.set(el, { clearProps: props }); }; }
          if (!v.style.backgroundColor) gsap.set(v, { backgroundColor: clear });
          gsap.to(v, Object.assign({ backgroundColor: on ? accent : clear, overwrite: 'auto', onComplete: done(v, 'backgroundColor') }, pace));
          els.forEach(function (el) {
            gsap.to(el, Object.assign({ color: on ? contrast : rust.get(el), opacity: dim ? 0.4 : 1, overwrite: 'auto', onComplete: done(el, 'color,opacity') }, pace));
          });
          if (!pijl) return;
          if (on) {
            if (!+gsap.getProperty(pijl, 'opacity')) gsap.set(pijl, { x: -rem(0.5), color: contrast });
            gsap.to(pijl, { opacity: 1, x: 0, duration: 0.35 * t, ease: 'power3.out', overwrite: true });
          } else if (pijl.style.opacity) {
            gsap.to(pijl, { opacity: 0, x: rem(0.25), duration: 0.25 * t, ease: 'sine.inOut', overwrite: true, onComplete: function () { gsap.set(pijl, { clearProps: 'opacity,transform,color' }); } });
          }
        });
      }
      vakken.forEach(function (v) {
        var link = v.querySelector('.contact-detail_link');
        listen(v, 'pointerenter', function (e) { if (e.pointerType === 'mouse' && mouse.matches) set(link ? v : null); });
        if (link) listen(link, 'focusin', function () { if (link.matches(':focus-visible')) set(v); });
      });
      listen(bar, 'pointerleave', function () { set(null); });
      listen(bar, 'focusout', function (e) { if (!bar.contains(e.relatedTarget)) set(null); });
      a.undo(function () {
        gsap.killTweensOf(bar.querySelectorAll('*'));
        gsap.set(vakken.concat.apply(vakken, vakken.map(tekst)).concat([].slice.call(bar.querySelectorAll('.contact-detail_pijl'))), { clearProps: 'backgroundColor,color,opacity,transform' });
      });
    });
  });

  return a.clean;
}

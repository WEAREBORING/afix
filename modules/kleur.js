/* Afix modules/kleur.js: zachte kleurwissel tussen secties. Geladen door site.js op elke pagina met secties; init(container, a) start de module, de teruggegeven functie ruimt hem op. */
export function init(container, a) {
  var reduce = a.reduce, listen = a.listen, raf = a.raf, undo = a.undo;

  /* Waar twee secties met een andere achtergrond op elkaar stoten, loopt de kleur over zoals tussen Cultuur en Kernwaarden
     (waarden.js; keuze van de gebruiker): komt de bovenkant van de volgende sectie boven 55% van de schermhoogte, dan krijgt
     de sectie erboven in 0,8 seconde (power2.inOut) dezelfde achtergrond; scrol je terug tot onder 65%, dan weer de eigen.
     Er is geen attribuut: de code leest de volgorde van de secties in main-wrapper, zodat de marketing in Webflow vrij
     secties kan slepen. Gaat het van licht naar donker of terug, dan schuiven de theme-tokens van die sectie mee naar hun
     tegenhanger (text/primary naar text/inverse enzovoort), zodat de tekst leesbaar blijft. Een blok met een eigen dicht vlak
     (een witte kaart op krijt) houdt zijn tokens, de zwarte logo's in reviews_logos keren om naar wit, en een vlak in een
     achtergrondvorm (*_background, zoals de zwarte schaduw onder de gele lijn in Historie) vervaagt: het is gemaakt voor de
     eigen kleur van de sectie.
     Niet: de rand onder een hero (data-a-hero, data-a-page-hero), een sectie die er met ronde hoeken overheen schuift (Werken
     bij, Reviews over de teamfoto), en Cultuur naar Kernwaarden: dat doet waarden.js. Reduced motion en zonder site.js: de
     harde rand uit de class. */
  var PAIRS = [['surface--page', 'surface--dark'], ['text--primary', 'text--inverse'], ['text--secondary', 'text--inverse-secondary'], ['text--muted', 'text--inverse-muted'],
    ['border--strong', 'border--inverse'], ['border--subtle', 'border--inverse-subtle'], ['surface--subtle', 'surface--subtle-inverse']];
  var hero = '[data-a-hero], [data-a-page-hero]';
  var sections = [].filter.call(container.querySelectorAll('.main-wrapper > section'), function (s) { return s.offsetHeight; });
  var edges = [];
  sections.forEach(function (up, i) {
    var next = sections[i + 1];
    if (!next || up.matches(hero) || up.querySelector(hero) || next.querySelector('[data-a-value]')) return;
    edges.push({ up: up, next: next, on: null, m: 0, bg: null });
  });
  if (!edges.length || reduce.matches) return a.clean;

  a.withGsap(function (gsap) {
    function rgba(v) { var c = gsap.utils.splitColor(v.trim()); return c.length > 3 ? c : c.concat(1); }
    function mix(p, q, t) { return 'rgba(' + p.map(function (v, k) { return k < 3 ? Math.round(v + (q[k] - v) * t) : +(v + (q[k] - v) * t).toFixed(3); }).join(', ') + ')'; }
    function isLight(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 127.5; }

    /* De kleuren lezen op het moment dat de wissel uit rust start: waarden.js kan Kernwaarden net donker hebben gemaakt, en
       een sectie kan pas bij het starten van de modules ronde hoeken krijgen (Reviews over de teamfoto in team.js) */
    function capture(b) {
      var up = b.up, cs = getComputedStyle(up), next = getComputedStyle(b.next), from = rgba(cs.backgroundColor), to = rgba(next.backgroundColor);
      b.bg = from.join() === to.join() || parseFloat(next.borderTopLeftRadius) ? null : [from, to];
      b.inline = up.style.backgroundColor;
      b.tokens = [];
      b.islands = [];
      b.ink = [];
      b.shades = [];
      if (!b.bg || isLight(from) === isLight(to)) return;
      var side = isLight(from) ? 0 : 1;
      PAIRS.forEach(function (p) {
        var own = '--_theme---' + p[side], mine = cs.getPropertyValue(own), theirs = cs.getPropertyValue('--_theme---' + p[1 - side]);
        if (mine.trim() && theirs.trim()) b.tokens.push({ name: own, from: rgba(mine), to: rgba(theirs), keep: mine.trim(), inline: up.style.getPropertyValue(own) });
      });
      // Een dicht vlak in een andere kleur dan de sectie houdt de oude tokens; zijn kinderen erven ze
      [].forEach.call(up.querySelectorAll('*'), function (el) {
        var last = b.islands[b.islands.length - 1];
        if (last && last.contains(el)) return;
        var c = rgba(getComputedStyle(el).backgroundColor);
        if (c[3] >= 0.5 && c.join() !== from.join()) b.islands.push(el);
      });
      b.ink = [].slice.call(up.querySelectorAll('.reviews_logos'));
      [].forEach.call(up.querySelectorAll('[class*="_background"] svg *'), function (el) {
        var c = getComputedStyle(el);
        if (c.fill !== 'none' && +c.fillOpacity) b.shades.push({ el: el, opacity: +c.fillOpacity });
      });
    }
    function paint(b) {
      var up = b.up, m = b.m;
      if (!m) return clear(b);
      up.style.backgroundColor = mix(b.bg[0], b.bg[1], m);
      b.tokens.forEach(function (t) { up.style.setProperty(t.name, mix(t.from, t.to, m)); });
      if (!b.painted) b.islands.forEach(function (el) { b.tokens.forEach(function (t) { el.style.setProperty(t.name, t.keep); }); });
      b.ink.forEach(function (el) { el.style.filter = 'invert(' + m + ')'; });
      b.shades.forEach(function (s) { s.el.style.fillOpacity = s.opacity * (1 - m); });
      b.painted = true;
    }
    // Terug naar de class; een kleur of token die waarden.js al inline had gezet komt terug
    function clear(b) {
      if (!b.painted) return;
      var up = b.up;
      up.style.backgroundColor = b.inline;
      b.tokens.forEach(function (t) {
        if (t.inline) up.style.setProperty(t.name, t.inline); else up.style.removeProperty(t.name);
        b.islands.forEach(function (el) { el.style.removeProperty(t.name); });
      });
      b.ink.forEach(function (el) { el.style.filter = ''; });
      b.shades.forEach(function (s) { s.el.style.fillOpacity = ''; });
      b.painted = false;
    }
    undo(function () { edges.forEach(clear); });

    var ticking = false;
    function update() {
      ticking = false;
      var H = window.innerHeight;
      edges.forEach(function (b) {
        // Twee grenzen, zodat de kleur niet heen en weer springt als je precies op de grens stilstaat
        var wanted = b.next.getBoundingClientRect().top < H * (b.on ? 0.65 : 0.55), first = b.on === null;
        if (wanted === b.on) return;
        b.on = wanted;
        if (wanted && !b.m) capture(b);
        if (!b.bg) return;
        if (first) { b.m = wanted ? 1 : 0; paint(b); }
        else gsap.to(b, { m: wanted ? 1 : 0, duration: 0.8, ease: 'power2.inOut', overwrite: true, onUpdate: paint, onUpdateParams: [b] });
      });
    }
    listen(window, 'scroll', function () { if (!ticking) { ticking = true; raf(update); } }, { passive: true });
    listen(window, 'resize', update);
    update();
  });

  return a.clean;
}

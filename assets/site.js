const burger = document.querySelector('.burger'), nav = document.getElementById('nav');
burger.addEventListener('click', () => burger.setAttribute('aria-expanded', nav.classList.toggle('open')));
const menus = [...document.querySelectorAll('.menu')];
menus.forEach(m => m.addEventListener('toggle', () => { if (m.open) menus.forEach(o => { if (o !== m) o.open = false; }); }));
document.addEventListener('click', e => { if (!e.target.closest('.menu')) menus.forEach(m => m.open = false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') menus.forEach(m => m.open = false); });

document.querySelector('.form')?.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, status = f.querySelector('.status');
  const bad = [...f.querySelectorAll('[required]')].find(i => !i.checkValidity());
  if (bad) {
    status.textContent = bad.type === 'checkbox' ? 'Marca la casella de privacitat per enviar.' : 'Revisa el nom i el correu electrònic.';
    bad.focus(); return;
  }
  status.textContent = 'Prototip: el formulari funciona, però encara no envia cap missatge.';
});

document.documentElement.classList.add('js');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let still = false;
document.querySelector('.motion')?.addEventListener('click', e => {
  still = !still; e.target.setAttribute('aria-pressed', still);
  e.target.textContent = still ? 'Activa el moviment' : 'Atura el moviment';
  document.body.classList.toggle('still', still);
});

// Portada: passi de fotos
const slides = [...document.querySelectorAll('.slides figure')], dots = [...document.querySelectorAll('.dots button')];
let cur = 0, timer;
function slide(i) {
  cur = i;
  slides.forEach((s, n) => s.classList.toggle('on', n === i));
  dots.forEach((d, n) => d.setAttribute('aria-pressed', n === i));
}
function play() { clearInterval(timer); if (!calm) timer = setInterval(() => { if (!still && !document.hidden) slide((cur + 1) % slides.length); }, 5500); }
if (slides.length) { dots.forEach((d, i) => d.addEventListener('click', () => { slide(i); play(); })); play(); }

// En quin moment ets
document.querySelectorAll('.stages li').forEach(li => ['pointerenter', 'focusin'].forEach(ev => li.addEventListener(ev, () => {
  document.querySelectorAll('.stages li, .viewer figure').forEach(x => x.classList.remove('on'));
  li.classList.add('on'); document.querySelectorAll('.viewer figure')[li.dataset.i].classList.add('on');
})));

// Aparició de les fotos
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('[data-reveal]').forEach(el => seen.observe(el));

// Capçalera compacta i paral·laxi
const top_ = document.querySelector('.top');
function onScroll() {
  top_.classList.toggle('small-top', scrollY > (top_.classList.contains('small-top') ? 20 : 120));
  if (calm || still) return;
  document.querySelectorAll('.cover').forEach(c => {
    const r = c.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) c.querySelector('img').style.transform = `translateY(${((r.top + r.height / 2 - innerHeight / 2) * -0.09).toFixed(1)}px)`;
  });
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Filtres de la galeria
document.querySelectorAll('.filters button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.filters button').forEach(o => o.setAttribute('aria-pressed', o === b));
  document.querySelectorAll('.gallery figure').forEach(f => f.hidden = !!b.dataset.f && f.dataset.cat !== b.dataset.f);
}));

// Visor de fotos
const lb = document.createElement('dialog');
lb.className = 'lb'; lb.setAttribute('aria-label', 'Visor de fotos');
lb.innerHTML = '<img class="lb-img" alt=""><div class="lb-bar"><button type="button" aria-label="Foto anterior">‹</button><p class="lb-cap" aria-live="polite"></p><button type="button" aria-label="Foto següent">›</button></div><button type="button" class="lb-close" aria-label="Tanca">×</button>';
document.body.append(lb);
let set = [], at = 0;
function showPhoto(i) {
  at = (i + set.length) % set.length;
  const a = set[at], im = lb.querySelector('.lb-img');
  im.src = a.getAttribute('href'); im.alt = a.dataset.caption;
  lb.querySelector('.lb-cap').textContent = `${a.dataset.caption} (${at + 1} de ${set.length})`;
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-lb]');
  if (!a) return;
  e.preventDefault();
  const group = a.dataset.lb === 'copia' ? 'portada' : a.dataset.lb;
  const scope = a.closest('.page') || document;
  set = [...scope.querySelectorAll(`a[data-lb="${group}"]`)].filter(x => !x.closest('[hidden]'));
  showPhoto(Math.max(0, set.findIndex(x => x.getAttribute('href') === a.getAttribute('href'))));
  lb.showModal(); document.body.style.overflow = 'hidden';
});
const [prev, next] = lb.querySelectorAll('.lb-bar button');
prev.onclick = () => showPhoto(at - 1); next.onclick = () => showPhoto(at + 1);
lb.querySelector('.lb-close').onclick = () => lb.close();
lb.addEventListener('close', () => document.body.style.overflow = '');
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showPhoto(at - 1); if (e.key === 'ArrowRight') showPhoto(at + 1); });
let x0 = null;
lb.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
lb.addEventListener('touchend', e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) showPhoto(at + (d < 0 ? 1 : -1)); x0 = null; });

// Preguntes freqüents: cercador i temes
const ft = document.querySelector('.faqtools');
if (ft) {
  const input = ft.querySelector('input'), btns = [...document.querySelectorAll('.faqnav button')];
  const groups = [...document.querySelectorAll('.faqgroup')], none = document.querySelector('.nores');
  let cat = '';
  const apply = () => {
    const q = input.value.trim().toLowerCase(); let any = false;
    groups.forEach(g => {
      let n = 0;
      g.querySelectorAll('details').forEach(d => { const ok = d.textContent.toLowerCase().includes(q); d.hidden = !ok; if (ok) n++; });
      g.hidden = (!q && cat && g.dataset.cat !== cat) || n === 0; if (!g.hidden) any = true;
    });
    none.hidden = any;
  };
  input.addEventListener('input', apply);
  btns.forEach(b => b.addEventListener('click', () => { cat = b.dataset.f; input.value = ''; btns.forEach(o => o.setAttribute('aria-pressed', o === b)); apply(); }));
}

// Carrussel d'opinions
document.querySelectorAll('.gcar').forEach(c => {
  const t = c.querySelector('.gtrack'), p = c.querySelector('.gprev'), n = c.querySelector('.gnext');
  const step = () => Math.max(260, t.clientWidth * 0.8);
  const upd = () => { p.disabled = t.scrollLeft < 8; n.disabled = t.scrollLeft + t.clientWidth > t.scrollWidth - 8; };
  p.addEventListener('click', () => t.scrollBy({ left: -step(), behavior: calm ? 'auto' : 'smooth' }));
  n.addEventListener('click', () => t.scrollBy({ left: step(), behavior: calm ? 'auto' : 'smooth' }));
  t.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
});

// Qüestionari: quin servei em va bé?
const quizEl = document.querySelector('[data-quiz]');
if (quizEl) {
  const link = s => document.querySelector('.page') ? '#' + s : s + '.html';
  const S = {
    pelvia: ['fisioterapia-sol-pelvia', 'Fisioteràpia de sòl pelvià', 'Una revisió del sòl pelvià va bé en qualsevol etapa, tinguis o no incontinència.'],
    embaras: ['fisioterapia-embaras', 'Fisioteràpia durant l’embaràs', 'Per alleujar el dolor i els canvis del cos mentre gestes.'],
    lactancia: ['assessoria-lactancia', 'Assessoria de lactància', 'Per resoldre dolor, dubtes i alimentació del nadó, amb pit o biberó.'],
    pediatrica: ['fisioterapia-pediatrica', 'Fisioteràpia pediàtrica', 'Des del naixement: tortícolis, còlics, reflux, asimetries i desenvolupament.'],
    respiratoria: ['fisioterapia-respiratoria', 'Fisioteràpia respiratòria infantil', 'Per ajudar a treure mocs en bronquiolitis, congestió i otitis.'],
    logopedia: ['logopedia-miofuncional', 'Logopèdia miofuncional', 'Succió, masticació, deglució i fre lingual.'],
    adults: ['fisioterapia-adults', 'Fisioteràpia d’adults', 'Esquena, cap, mandíbula i cicatrius, amb exercici actiu.'],
    prepart: ['prepart', 'Grup Prepar(A’)t', 'Exercici en grup reduït per a embarassades.'],
    mami: ['mami-bebe', 'Grup Mami&bebè', 'Recuperació postpart, sola o amb el nadó.'],
    pilates: ['pilates', 'Grup + que Pilates', 'Pilates en grups reduïts, adaptat a cada persona.'],
    hipo: ['hipopressius', 'Hipopressius', 'Abdomen i sòl pelvià a través de la respiració.'],
    grups: ['grups', 'Exercici funcional i menopausa', 'Força i mobilitat per a l’etapa que viuràs.']
  };
  const T = {
    q1: { q: 'Per a qui és la consulta?', o: [['Per a mi', 'mi'], ['Per al meu nadó o fill/a', 'nen']] },
    mi: { q: 'En quin moment ets?', o: [['Estic embarassada', 'emb'], ['He tingut un nadó fa poc', 'post'], ['Estic a la menopausa o s’acosta', 'men'], ['Cap d’aquestes', 'altre']] },
    nen: { q: 'Què us preocupa?', o: [['Mocs, tos, bronquiolitis o otitis', ['respiratoria', 'pediatrica']], ['Costa mamar o fa mal el pit', ['lactancia', 'logopedia']], ['Fre lingual, succió o mastegar', ['logopedia', 'lactancia']], ['Còlics, reflux, tortícolis, asimetries o desenvolupament', ['pediatrica', 'respiratoria']], ['Una revisió o no ho sé', ['pediatrica', 'lactancia']]] },
    emb: { q: 'Què t’agradaria?', o: [['Alleujar molèsties (lumbars, pubis, ciàtica…)', ['embaras', 'pelvia']], ['Preparar el sòl pelvià pel part', ['pelvia', 'prepart']], ['Fer exercici adaptat a l’embaràs', ['prepart', 'embaras']], ['No ho sé', ['embaras', 'pelvia']]] },
    post: { q: 'Què et passa?', o: [['Se m’escapa l’orina, tinc dolor o cicatriu', ['pelvia', 'mami']], ['Vull tornar a fer exercici', ['mami', 'pelvia']], ['Tinc dubtes o dolor amb la lactància', ['lactancia', 'pelvia']], ['Dolor d’esquena, coll o cap', ['adults', 'pelvia']]] },
    men: { q: 'Què et passa?', o: [['Pèrdues d’orina, pesadesa o sequedat', ['pelvia', 'grups']], ['Vull moure’m i guanyar força', ['grups', 'pelvia']], ['Dolor articular o d’esquena', ['adults', 'grups']]] },
    altre: { q: 'Què et passa?', o: [['Dolor d’esquena, cap, mandíbula o cicatrius', ['adults', 'pilates']], ['Incontinència, dolor pelvià o a les relacions', ['pelvia', 'hipo']], ['Vull fer exercici amb seguiment', ['pilates', 'hipo']], ['Problemes de pròstata o sòl pelvià masculí', ['pelvia', 'adults']]] }
  };
  let path = ['q1'], answers = [];
  const el = (h) => { quizEl.innerHTML = h; const f = quizEl.querySelector('h2'); f?.setAttribute('tabindex', '-1'); f?.focus({ preventScroll: true }); };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function ask() {
    const k = path[path.length - 1], t = T[k];
    el(`<p class="small">Pregunta ${path.length}</p><h2>${t.q}</h2><div class="opts">${t.o.map((o, i) => `<button type="button" class="opt" data-i="${i}">${o[0]}</button>`).join('')}</div>${path.length > 1 ? '<p><button type="button" class="back">← Torna enrere</button></p>' : ''}`);
    quizEl.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
      const v = t.o[+b.dataset.i][1]; answers.push(t.o[+b.dataset.i][0]);
      if (typeof v === 'string') { path.push(v); ask(); } else result(v);
    }));
    quizEl.querySelector('.back')?.addEventListener('click', () => { path.pop(); answers.pop(); ask(); });
  }
  function result(keys) {
    const [a, b] = keys.map(k => S[k]);
    const urgent = path.includes('nen') ? '<p class="small">Si el teu nadó té febre, respira amb dificultat o està molt decaigut, truca al pediatre o al 112 abans de demanar hora.</p>' : '';
    el(`<p class="small">Això és el que et recomanem per començar</p><h2>${a[1]}</h2><p class="lead">${a[2]}</p>
<p class="actions"><a class="btn" href="${link(a[0])}">Mira el servei</a> <a class="btn line" href="${link('reservar')}">Demana hora directament</a></p>
<p>També et pot interessar: <a href="${link(b[0])}">${b[1]}</a>.</p>${urgent}
<p class="small">És una orientació, no un diagnòstic. Si no ho tens clar, deixa’ns el teu contacte i una persona de l’equip et recomanarà el servei i l’hora que millor encaixin.</p>
<h3>Que et contactem</h3>
<form class="form qform" novalidate>
<label>Nom<input name="nom" autocomplete="name" required></label>
<label>Correu o telèfon<input name="contacte" autocomplete="email" required></label>
<label class="full">Vols afegir alguna cosa? (opcional)<textarea name="nota" rows="3"></textarea></label>
<p class="small full">No cal que ens expliquis dades de salut detallades per aquí: ja en parlarem en persona.</p>
<label class="check full"><input type="checkbox" name="rgpd" required> <span>He llegit la <a href="${link('legal')}">política de privacitat</a> i accepto que feu servir aquestes dades per respondre’m.</span></label>
<input type="hidden" name="resposta" value="${esc(answers.join(' > '))}">
<button class="btn" type="submit">Envia la consulta</button><p class="status full" role="status"></p></form>
<p><button type="button" class="back">Torna a començar</button></p>`);
    quizEl.querySelector('.back').addEventListener('click', () => { path = ['q1']; answers = []; ask(); });
    quizEl.querySelector('.qform').addEventListener('submit', e => {
      e.preventDefault(); const f = e.target, st = f.querySelector('.status');
      const bad = [...f.querySelectorAll('[required]')].find(i => i.type === 'checkbox' ? !i.checked : !i.value.trim());
      if (bad) { st.textContent = bad.type === 'checkbox' ? 'Marca la casella de privacitat per enviar.' : 'Escriu el teu nom i un correu o telèfon.'; bad.focus(); return; }
      st.textContent = 'Prototip: el qüestionari funciona, però encara no envia cap missatge.';
    });
  }
  ask();
}

// Demana hora: obre l'agenda de Nuclisoftware en una finestra emergent (com la web actual).
// Si el navegador la bloqueja, el botó segueix el seu enllaç normal.
document.addEventListener('click', e => {
  const a = e.target.closest('[data-cita]');
  if (!a) return;
  const url = 'https://nuclisoftware.es/ajax/citaonline/pedirHora.php?idCliente=c56fe9b7038887c9325ac51cb7778585-2&idioma=cat';
  const w = Math.min(560, screen.availWidth), h = Math.min(820, screen.availHeight);
  const win = window.open(url, 'citaonline', `width=${w},height=${h},left=${Math.max(0,(screen.availWidth-w)/2)},top=${Math.max(0,(screen.availHeight-h)/2)},scrollbars=yes,resizable=yes`);
  if (win) { e.preventDefault(); win.focus(); }
});

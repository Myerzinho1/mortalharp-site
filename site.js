{
  const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const guarda = v => { try { localStorage.setItem('idioma', v); } catch {} };
  const le = () => { try { return localStorage.getItem('idioma'); } catch { return 'x'; } };
  const sel = $('#idioma');
  sel.addEventListener('change', () => { guarda(sel.value); location.href = sel.selectedOptions[0].dataset.url + location.search + location.hash; });
  // Primeira visita à página inicial: abre no idioma do navegador. Depois vale a escolha da pessoa.
  if (location.pathname === '/' && !le()) {
    const quer = navigator.language.slice(0, 2), op = [...sel.options].find(o => o.value === quer);
    guarda(op ? quer : 'en');
    if (op && quer !== 'en') location.replace(op.dataset.url + location.hash);
  }

  // Catálogo: categoria, situação, busca e ordem ficam no endereço, para o link poder ser mandado.
  const f = $('#filtros');
  if (f) {
    const q = $('#q'), ordem = $('#ordem'), grade = $('.grade'), vazio = $('#vazio'), tit = $('#tit'), nomes = JSON.parse(tit.dataset.t), cartoes = $$('.cartao');
    const limpa = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const doLink = () => {
      const u = new URLSearchParams(location.search);
      for (const k of ['c', 's']) f.elements[k].value = [...f.elements[k]].some(r => r.value === u.get(k)) ? u.get(k) : '';
      q.value = u.get('q') ?? '';
      ordem.value = ['n', 'p'].includes(u.get('o')) ? u.get('o') : 'd';
    };
    const mostra = grava => {
      const c = f.elements.c.value, s = f.elements.s.value, pal = limpa(q.value).split(/\s+/).filter(Boolean), o = ordem.value;
      let n = 0;
      cartoes.forEach(x => { const d = x.dataset, t = limpa(d.t); x.hidden = !((!c || d.c === c) && (!s || d.s === s) && pal.every(p => t.includes(p))); n += !x.hidden; });
      [...cartoes].sort((a, b) => o === 'n' ? a.dataset.n.localeCompare(b.dataset.n) : o === 'p' ? (a.dataset.p || 1e9) - (b.dataset.p || 1e9) : b.dataset.d.localeCompare(a.dataset.d)).forEach(x => grade.append(x));
      grade.classList.toggle('so', n === 1);
      vazio.hidden = n > 0;
      const h = $('h2', vazio);
      h.textContent = pal.length || s ? h.dataset.busca : h.dataset.cat;
      $('img', vazio).src = `/img/vitral-${c || 'scripts'}.webp`;
      tit.textContent = nomes[c][0];
      $('#sub').textContent = nomes[c][1];
      $$('header .cats a').forEach(a => a.dataset.c === c ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      if (!grava) return;
      const u = new URLSearchParams();
      if (c) u.set('c', c);
      if (s) u.set('s', s);
      if (pal.length) u.set('q', q.value.trim());
      if (o !== 'd') u.set('o', o);
      history.replaceState(null, '', location.pathname + (String(u) && '?' + u));
    };
    const muda = () => mostra(true);
    f.addEventListener('change', muda);
    ordem.addEventListener('change', muda);
    q.addEventListener('input', muda);
    f.addEventListener('submit', e => e.preventDefault());
    $('.busca').addEventListener('submit', e => { e.preventDefault(); muda(); });
    doLink();
    mostra(false);
  }

  // Galeria do produto.
  const g = $('#galeria');
  if (g) {
    const ms = $$('.minis button', g), a = $('figure a', g), i = $('img', a), [n, x] = $('figcaption', g).children;
    const abre = b => {
      const k = b.dataset.img;
      ms.forEach(m => m.setAttribute('aria-pressed', m === b));
      a.href = `/img/${k}.webp`;
      i.srcset = `/img/${k}-800.webp 800w, /img/${k}.webp 1920w`;
      i.src = `/img/${k}.webp`;
      i.alt = n.textContent = b.dataset.n;
      x.textContent = b.dataset.x;
    };
    ms.forEach((b, k) => {
      b.addEventListener('click', () => abre(b));
      b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const v = ms[(k + d + ms.length) % ms.length]; v.focus(); abre(v); } });
    });
  }

  // Fagulhas das velas na capa.
  const cv = $('#brasas');
  if (cv && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const ctx = cv.getContext('2d');
    let W, H, roda = false;
    const nasce = v => ({ v, x: .38 + Math.random() * .62, y: .72 + Math.random() * .3, r: .6 + Math.random() * 1.5, s: .001 + Math.random() * .0022, f: Math.random() * 6.3 });
    const ps = Array.from({ length: 46 }, () => nasce(Math.random()));
    const mede = () => { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; };
    const passo = t => {
      if (!roda) return;
      ctx.clearRect(0, 0, W, H);
      ps.forEach((p, k) => {
        p.v += p.s;
        if (p.v > 1) { ps[k] = nasce(0); return; }
        ctx.globalAlpha = Math.max(0, Math.sin(p.v * Math.PI) * (.55 + .35 * Math.sin(t / 130 + p.f)));
        ctx.fillStyle = p.r > 1.5 ? '#ffb45e' : '#e8662e';
        ctx.beginPath();
        ctx.arc((p.x + Math.sin(t / 1700 + p.f) * .012) * W, (p.y - p.v * .6) * H, p.r, 0, 6.3);
        ctx.fill();
      });
      requestAnimationFrame(passo);
    };
    mede();
    addEventListener('resize', mede);
    new IntersectionObserver(([x]) => { const era = roda; roda = x.isIntersecting; if (roda && !era) requestAnimationFrame(passo); }).observe(cv);
  }
}

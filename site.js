{
  const guarda = v => { try { localStorage.setItem('idioma', v); } catch {} };
  const le = () => { try { return localStorage.getItem('idioma'); } catch { return 'x'; } };
  const sel = document.getElementById('idioma');
  sel.addEventListener('change', () => { guarda(sel.value); location.href = sel.selectedOptions[0].dataset.url + location.hash; });
  // Primeira visita à página inicial: abre no idioma do navegador. Depois vale a escolha da pessoa.
  if (location.pathname === '/' && !le()) {
    const quer = navigator.language.slice(0, 2), op = [...sel.options].find(o => o.value === quer);
    guarda(op ? quer : 'en');
    if (op && quer !== 'en') location.replace(op.dataset.url + location.hash);
  }
  const marca = (bs, b) => bs.forEach(x => x.setAttribute('aria-pressed', x === b));
  const salas = [...document.querySelectorAll('.salas button')];
  salas.forEach(b => b.addEventListener('click', () => {
    marca(salas, b);
    document.querySelectorAll('.palco figure').forEach(f => { f.hidden = f.id !== b.getAttribute('aria-controls'); });
  }));
  const minis = [...document.querySelectorAll('.minis button')], g = document.getElementById('grande');
  minis.forEach(b => b.addEventListener('click', () => {
    const n = b.dataset.img, i = g.querySelector('img');
    marca(minis, b);
    g.href = `/img/${n}.webp`;
    i.srcset = `/img/${n}-800.webp 800w, /img/${n}.webp 1920w`;
    i.src = `/img/${n}.webp`;
    i.alt = b.querySelector('img').alt;
  }));
}

// slow tours: open on the best screen, then walk one flow. Tap the phone and it is yours
const calmT = matchMedia('(prefers-reduced-motion: reduce)').matches, nap = ms => new Promise(r => setTimeout(r, ms));
const fit = () => document.documentElement.style.setProperty('--pz', Math.max(.66, Math.min(1, (innerHeight - (innerWidth > 940 ? 215 : 300)) / 734)).toFixed(3));
fit(); addEventListener('resize', fit);
function tour(sec, steps) {
  const ph = sec.querySelector('.ph'), f = ph.querySelector('iframe'), im = [...ph.querySelectorAll('img,video')], cap = sec.querySelector('.cap'), btn = sec.querySelector('.pp'), fg = document.createElement('i');
  let tok = 0, run = 0, vis = 0, begun = 0; fg.className = 'fg'; ph.append(fg);
  const doc = () => f.contentDocument, say = c => { cap.innerHTML = `<b>${c[0]}</b>${c[1]}` };
  const ready = async sel => { for (let i = 0; i < 80; i++) { const e = doc()?.readyState == 'complete' && doc().querySelector(sel); if (e) return e; await nap(80) } };
  const point = async (x, y) => { fg.style.left = x + 'px'; fg.style.top = y + 'px'; fg.classList.add('on'); await nap(850); fg.classList.add('dn'); await nap(230); fg.classList.remove('dn') };
  const reload = async () => { ph.classList.add('fd'); await nap(320); await new Promise(r => { f.addEventListener('load', r, { once: true }); f.contentWindow.location.reload() }); await nap(260); ph.classList.remove('fd') };
  async function play(again) {
    const t = ++tok, on = () => t == tok; run = 1; btn.textContent = 'Pause';
    for (; ;) {
      if (again && f) await reload(); again = 1;
      for (const s of steps) {
        while (on() && (!vis || document.hidden)) await nap(250);
        if (!on()) return;
        if (f) doc()?.querySelectorAll('.hit').forEach(e => e.classList.remove('hit'));
        if (s.tap) { const e = await ready(s.tap); if (!on()) return; if (e) { const r = e.getBoundingClientRect(); await point(r.x + r.width / 2, r.y + r.height / 2); if (!on()) return fg.classList.remove('on'); e.click() } }
        if (s.buy != null) { await ready('body'); f.contentWindow.postMessage({ buy: s.buy }, '*') }
        if (s.go) { await ready('body'); f.contentWindow.postMessage(s.go, '*') }
        if (s.at) { await point(ph.clientWidth * s.at[0], ph.clientHeight * s.at[1]); if (!on()) return fg.classList.remove('on') }
        fg.classList.remove('on');
        if (s.img != null) { im.forEach((e, k) => { e.classList.toggle('on', k == s.img); if (e.play && k != s.img) e.pause() }); const v = im[s.img]; if (v.play) { v.currentTime = 0; v.play().catch(() => {}) } }
        say(s.c);
        if (s.hit) { await nap(650); if (!on()) return; const e = [...doc().querySelectorAll('.fcard,.row')].find(x => x.textContent.includes(s.hit)); e?.classList.add('hit') }
        await nap(s.w || 3400);
      }
    }
  }
  const hold = () => im.forEach(e => e.pause?.());
  const pause = () => { tok++; run = 0; hold(); fg.classList.remove('on'); btn.textContent = 'Play' };
  btn.onclick = () => run ? pause() : play(begun++); say(steps[0].c);
  addEventListener('blur', () => setTimeout(() => { if (f && run && document.activeElement == f) pause() }));
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (!vis) hold(); else if (run) im.forEach(e => e.play && e.classList.contains('on') && !e.ended && e.play().catch(() => {})); if (vis && !begun && !calmT) { begun = 1; play(0) } }, { threshold: .35 }).observe(ph);
  if (calmT) btn.textContent = 'Play';
}
// heavy parts wait until someone scrolls near them
{
  const near = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    near.unobserve(e.target); const t = e.target;
    if (t.dataset.src) t.src = t.dataset.src;
    if (t.dataset.poster) t.poster = t.dataset.poster;
  }), { rootMargin: '900px 0px' });
  document.querySelectorAll('[data-src],[data-poster]').forEach(e => near.observe(e));
}
// the thinking stays closed until someone asks
{
  const b = document.getElementById('ask'), t = document.getElementById('thinking');
  if (b) {
    const set = (o, go) => { t.hidden = !o; b.setAttribute('aria-expanded', o); b.textContent = o ? 'Hide the thinking' : 'See the thinking'; if (o) { if (go) t.scrollIntoView({ behavior: calmT ? 'auto' : 'smooth' }) } };
    b.onclick = () => set(t.hidden, 1);
    if (location.hash == '#thinking') set(1, 1);
  }
  // back from the game: say how it went
  const q = new URLSearchParams(location.search), g = document.body.dataset.jam?.split('|'), m = /^(\d+)-(\d+)$/.exec(q.get('jam'));
  if (g && m) {
    const d = document.createElement('div'), v = q.has('v') ? '&vintage' : '', p = +q.get('p') || 0, i = +g[0]; d.className = 'jr';
    d.innerHTML = `<div class="in"><p></p><a href="jam.html?go=${(i + 1) % 4}${v}">Next: ${g[2]}</a><a class="o" href="jam.html?go=${i}${v}">Play again</a></div>`;
    d.querySelector('p').textContent = `You and ${g[1]} won ${m[1]} to ${m[2]} with ${p} passes`; document.body.prepend(d);
  }
}

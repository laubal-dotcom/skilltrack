await state.page.setViewportSize({ width: 960, height: 1280 });
await state.page.goto('http://127.0.0.1:4173/portfolio/muhammad-iqbal-tawakal', { waitUntil: 'domcontentloaded' });
await state.page.waitForTimeout(7000);
const info = await state.page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  // sidebar "Tentang" and content "Proyek" should be side by side
  const tentang = [...document.querySelectorAll('h2')].find(h => h.innerText === 'Tentang');
  const proyek = [...document.querySelectorAll('h2')].find(h => h.innerText.includes('Proyek'));
  const tR = tentang?.getBoundingClientRect(), pR = proyek?.getBoundingClientRect();
  return {
    vw,
    pageH: document.body.scrollHeight,
    tentangX: tR ? Math.round(tR.x) : null,
    proyekX: pR ? Math.round(pR.x) : null,
    sideBySide: tR && pR ? Math.abs(tR.y - pR.y) < 50 : null,
    hScroll: document.documentElement.scrollWidth > vw + 2
  };
});
console.log(JSON.stringify(info));

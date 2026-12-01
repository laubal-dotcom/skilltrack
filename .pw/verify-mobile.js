await state.page.setViewportSize({ width: 390, height: 844 });
await state.page.reload({ waitUntil: 'domcontentloaded' });
await state.page.waitForTimeout(6000);
const info = await state.page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const tentang = [...document.querySelectorAll('h2')].find(h => h.innerText === 'Tentang');
  const proyek = [...document.querySelectorAll('h2')].find(h => h.innerText.includes('Proyek'));
  const tR = tentang?.getBoundingClientRect(), pR = proyek?.getBoundingClientRect();
  return { vw, pageH: document.body.scrollHeight, tentangY: tR ? Math.round(tR.y) : null, proyekY: pR ? Math.round(pR.y) : null, stacked: tR && pR ? pR.y > tR.y + 100 : null, hScroll: document.documentElement.scrollWidth > vw + 2 };
});
console.log(JSON.stringify(info));

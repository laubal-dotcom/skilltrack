await state.page.setViewportSize({ width: 768, height: 1024 });
await state.page.reload({ waitUntil: 'domcontentloaded' });
await state.page.waitForTimeout(5000);
const info = await state.page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const h1 = document.querySelector('h1');
  const r = h1 ? h1.getBoundingClientRect() : null;
  // check for elements wider than viewport
  const wide = [];
  document.querySelectorAll('body *').forEach(el => {
    const b = el.getBoundingClientRect();
    if (b.right > vw + 2 && b.width < vw - 10) wide.push({ tag: el.tagName, cls: (el.className || '').toString().substring(0, 60), right: Math.round(b.right), w: Math.round(b.width) });
  });
  // measure card widths in project grid
  const cards = [...document.querySelectorAll('article')].map(a => Math.round(a.getBoundingClientRect().width));
  return { vw, h1: r ? { x: Math.round(r.x), w: Math.round(r.width) } : null, pageH: document.body.scrollHeight, wide: wide.slice(0, 10), cardWidths: cards, hScroll: document.documentElement.scrollWidth > vw + 2 };
});
console.log(JSON.stringify(info, null, 1));

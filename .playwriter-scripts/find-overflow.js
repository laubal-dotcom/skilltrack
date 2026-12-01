const vw = await state.page.evaluate(() => document.documentElement.clientWidth);
const offenders = await state.page.evaluate((vw) => {
  const bad = [];
  document.querySelectorAll('*').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.width > vw + 1 || r.right > vw + 1) {
      const cls = (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || '').toString().substring(0, 80);
      bad.push({ tag: el.tagName, cls, w: Math.round(r.width), right: Math.round(r.right) });
    }
  });
  return bad.slice(0, 15);
}, vw);
return { vw, offenders };

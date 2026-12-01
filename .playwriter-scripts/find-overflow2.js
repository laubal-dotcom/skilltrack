const data = await state.page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const bad = [];
  document.querySelectorAll('body *').forEach(el => {
    const r = el.getBoundingClientRect();
    // leaf-ish offenders: right edge beyond viewport
    if (r.right > vw + 1 && r.width < vw) {
      const cls = (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || '').toString();
      const txt = (el.innerText || '').substring(0, 60).replace(/\n/g, ' ');
      bad.push({ tag: el.tagName, cls: cls.substring(0, 90), w: Math.round(r.width), right: Math.round(r.right), txt });
    }
  });
  // sort by right desc, dedupe-ish
  return bad.sort((a, b) => b.right - a.right).slice(0, 20);
});
return data;

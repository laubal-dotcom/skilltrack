const data = await state.page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const dw = document.documentElement.scrollWidth;
  const bad = [];
  document.querySelectorAll('body *').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.right > vw + 1) {
      const cls = (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || '').toString();
      const txt = (el.innerText || '').substring(0, 50).replace(/\n/g, ' ');
      bad.push({ tag: el.tagName, cls: cls.substring(0, 90), w: Math.round(r.width), x: Math.round(r.x), right: Math.round(r.right), txt });
    }
  });
  return { vw, scrollW: dw, count: bad.length, bad: bad.sort((a,b)=>b.right-a.right).slice(0, 12) };
});
return data;

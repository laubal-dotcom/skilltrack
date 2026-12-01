const issues = await state.page.evaluate(() => {
  const headings = [...document.querySelectorAll('h1,h2,h3')].map(h => {
    const r = h.getBoundingClientRect();
    return { t: h.innerText.substring(0, 40), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width) };
  });
  const clips = [];
  document.querySelectorAll('article, section, div').forEach(el => {
    if (el.scrollWidth > el.clientWidth + 4 && el.clientWidth > 50) {
      clips.push({ cls: (el.className || '').toString().substring(0, 70), sw: el.scrollWidth, cw: el.clientWidth, txt: (el.innerText || '').substring(0, 40) });
    }
  });
  // find elements whose children overflow horizontally
  const vw = document.documentElement.clientWidth;
  const wide = [];
  document.querySelectorAll('body *').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.right > vw + 2 && r.width < vw - 10) wide.push({ tag: el.tagName, cls: (el.className || '').toString().substring(0, 60), right: Math.round(r.right), w: Math.round(r.width) });
  });
  return { headings, clips: clips.slice(0, 12), wide: wide.slice(0, 12), vw };
});
console.log(JSON.stringify(issues, null, 1));

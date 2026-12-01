await state.page.setViewportSize({ width: 375, height: 812 });
const routes = ['/', '/portfolios', '/portfolio/muhammad-iqbal-tawakal', '/auth', '/dashboard', '/skills', '/goals', '/projects', '/certificates', '/experiences', '/portfolio/settings', '/cv'];
const results = [];
for (const route of routes) {
  try {
    await state.page.goto('http://127.0.0.1:4173' + route, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await state.page.waitForTimeout(3000);
    const metrics = await state.page.evaluate(() => {
      const doc = document.documentElement;
      return { scrollW: doc.scrollWidth, clientW: doc.clientW, hasHScroll: doc.scrollWidth > doc.clientW + 2, len: document.body.innerText.length };
    });
    results.push({ route, finalUrl: state.page.url().replace('http://127.0.0.1:4173',''), ...metrics });
  } catch (e) {
    results.push({ route, error: e.message.substring(0, 150) });
  }
}
return results;

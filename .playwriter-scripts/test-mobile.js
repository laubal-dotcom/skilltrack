await state.page.setViewportSize({ width: 375, height: 812 });
const routes = ['/', '/portfolios', '/portfolio/muhammad-iqbal-tawakal', '/auth', '/dashboard', '/skills', '/goals', '/projects', '/certificates', '/experiences', '/portfolio/settings', '/cv'];
const results = [];
for (const route of routes) {
  try {
    await state.page.goto('https://skilltrack-gold.vercel.app' + route, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await state.page.waitForTimeout(3500);
    const metrics = await state.page.evaluate(() => {
      const doc = document.documentElement;
      return {
        scrollW: doc.scrollWidth,
        clientW: doc.clientWidth,
        scrollH: doc.scrollHeight,
        hasHScroll: doc.scrollWidth > doc.clientWidth + 2,
        bodyTextLen: document.body.innerText.length
      };
    });
    results.push({ route, finalUrl: state.page.url().replace('https://skilltrack-gold.vercel.app',''), ...metrics });
  } catch (e) {
    results.push({ route, error: e.message.substring(0, 150) });
  }
}
return results;

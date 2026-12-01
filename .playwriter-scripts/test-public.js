const routes = ['/', '/auth', '/portfolios', '/portfolio/muhammad-iqbal-tawakal'];
const results = [];
for (const route of routes) {
  try {
    await state.page.goto('https://skilltrack-gold.vercel.app' + route, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await state.page.waitForTimeout(2500);
    const url = state.page.url();
    const title = await state.page.title();
    const bodyText = await state.page.locator('body').innerText();
    const logs = await getLatestLogs({ page: state.page, sinceLastCall: true });
    const errors = logs.filter(l => /error|fail|uncaught/i.test(l.text || l.message || JSON.stringify(l)));
    results.push({ route, finalUrl: url, title, textLen: bodyText.length, snippet: bodyText.substring(0, 120).replace(/\n/g, ' | '), errorCount: errors.length, errors: errors.slice(0, 3).map(e => (e.text || e.message || JSON.stringify(e)).substring(0, 200)) });
  } catch (e) {
    results.push({ route, error: e.message.substring(0, 200) });
  }
}
return results;

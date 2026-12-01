const routes = ['/dashboard', '/skills', '/goals', '/projects', '/certificates', '/experiences', '/profile', '/cv', '/portfolio', '/admin'];
const results = [];
for (const route of routes) {
  try {
    await state.page.goto('https://skilltrack-gold.vercel.app' + route, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await state.page.waitForTimeout(3500);
    const url = state.page.url();
    const bodyText = await state.page.locator('body').innerText();
    const logs = await getLatestLogs({ page: state.page, sinceLastCall: true });
    const errors = logs.filter(l => /error|fail|uncaught/i.test(JSON.stringify(l)));
    results.push({ route, finalUrl: url, textLen: bodyText.length, snippet: bodyText.substring(0, 150).replace(/\n/g, ' | '), errorCount: errors.length, errors: errors.slice(0, 2).map(e => JSON.stringify(e).substring(0, 200)) });
  } catch (e) {
    results.push({ route, error: e.message.substring(0, 200) });
  }
}
return results;

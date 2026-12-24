import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium } from 'playwright-core'
import { fixture } from './harness.js'
const f = await fixture()
let browser
try {
  const executablePath =
    process.env.CHROME_PATH ||
    [
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
    ].find((p) => fs.existsSync(p))
  browser = await chromium.launch({ executablePath, headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const goto = async (path) => {
    await page.goto(f.base + path)
    await page.locator('main h1,main h2').first().waitFor()
  }
  const button = (name) => page.getByRole('button', { name, exact: true })
  const email = 'journey@example.org'
  fs.mkdirSync('test-results', { recursive: true })
  await goto('/')
  await page
    .getByRole('heading', { name: 'Every ball. Every insight.' })
    .waitFor()
  assert.equal(await page.locator('.workspace').count(), 0)
  await page.screenshot({ path: 'test-results/landing-desktop.png' })
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
    if (width === 390)
      await page.screenshot({
        path: 'test-results/landing-mobile.png',
        fullPage: true,
      })
  }
  await page.setViewportSize({ width: 1440, height: 960 })
  await goto('/players?format=ODI')
  assert.equal(await page.locator('.desktop-side').count(), 0)
  await page.getByRole('link', { name: 'Create an account' }).click()
  await page.getByLabel('Name', { exact: true }).fill('Journey Reader')
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page
    .getByLabel('Password', { exact: true })
    .fill('a-demo-journey-password')
  await button('Create account').click()
  await page.getByRole('heading', { name: 'Player explorer' }).waitFor()
  assert.ok(page.url().includes('/players?format=ODI'))
  await page.locator('.roster-card').first().waitFor()
  await page.screenshot({ path: 'test-results/explorer.png' })
  await page.getByLabel('Sort by').selectOption('wickets')
  await button('Table').click()
  await page.locator('.roster-name').first().waitFor()
  await page.getByPlaceholder('Search players').fill('Arjun')
  await page
    .locator('.roster-results[aria-busy="false"] .roster-name')
    .getByText('Arjun Mehta')
    .click()
  await page.getByRole('heading', { name: 'Arjun Mehta' }).waitFor()
  await page.screenshot({ path: 'test-results/profile.png' })
  await button('Add photo').click()
  await page
    .locator('.photo-editor input')
    .setInputFiles('client/public/ground.jpg')
  await button('Save photo').click()
  await page.locator('.banner-portrait img').waitFor()
  await page.reload()
  await page.waitForFunction(
    () => document.querySelector('.banner-portrait img')?.naturalWidth === 400,
  )
  await page.getByRole('link', { name: 'Player explorer', exact: true }).click()
  await page.locator('.roster-name img').waitFor()
  await button('Cards').click()
  await button('Edit photo for Arjun Mehta').click()
  await button('Remove photo').click()
  await button('Add photo for Arjun Mehta').waitFor()
  await page.locator('.roster-card a').first().click()
  await button('Statistics').click()
  await page.getByRole('heading', { name: 'Batting', exact: true }).waitFor()
  await button('Analysis').click()
  await page.getByRole('heading', { name: 'Performance splits' }).waitFor()
  await button('Matches').click()
  await page.locator('main a[href^="/matches/"]').first().click()
  await button('Scorecard').waitFor()
  await goto('/players/demo-ishan-rao?format=ODI')
  await button('Bowling').click()
  await page.getByRole('heading', { name: 'Bowling returns' }).waitFor()
  await button('Batting').click()
  await page.getByRole('heading', { name: 'Run breakdown' }).waitFor()
  await page.getByRole('link', { name: 'Compare', exact: true }).click()
  assert.equal(
    await page.getByLabel('Player 1', { exact: true }).inputValue(),
    'demo-ishan-rao',
  )
  assert.equal(await button('Account').innerText(), 'JR')
  await goto('/')
  await page.getByText('Demo workspace').waitFor()
  await page.screenshot({ path: 'test-results/dashboard-desktop.png' })
  await page.getByRole('button', { name: /Search CricIQ/ }).click()
  await page.getByPlaceholder('Players, teams, matches or news').fill('Arjun')
  await page
    .getByRole('dialog')
    .getByRole('link', { name: /Arjun Mehta/ })
    .click()
  await page.getByRole('heading', { name: 'Arjun Mehta' }).waitFor()
  await button('ODI').click()
  await page.getByRole('heading', { name: 'Recent batting innings' }).waitFor()
  await button('Save').click()
  await button('Saved').waitFor()
  await goto('/compare')
  await page.getByRole('heading', { name: 'Side by side' }).waitFor()
  await page.getByLabel('Format', { exact: true }).selectOption('T20')
  await page.locator('.chart svg.recharts-surface').first().waitFor()
  await button('Save').click()
  await button('Saved').waitFor()
  await goto('/favourites')
  await page.getByLabel('Collection').selectOption('comparisons')
  await page.locator('main a[href^="/compare?"]').waitFor()
  await page.reload()
  await page.getByLabel('Collection').selectOption('comparisons')
  await page.locator('main a[href^="/compare?"]').click()
  assert.ok(page.url().includes('format=T20'))
  await goto('/teams/Mumbai%20Waves')
  await button('Save').click()
  await button('Saved').waitFor()
  await goto('/fantasy')
  await button('Generate Best XI').click()
  await page.getByText('Optimized squad selected').waitFor()
  await button('Save fantasy XI').click()
  await page.getByText('XI saved').waitFor()
  await goto('/quiz')
  await button('Start round').first().click()
  await page.locator('.chips button').first().click()
  await button('Play again').waitFor()
  await goto('/account')
  await button('Sign out').click()
  await page.getByRole('link', { name: 'Sign in', exact: true }).click()
  await page.getByLabel('Email', { exact: true }).fill(email)
  const password = page.getByLabel('Password', { exact: true })
  await password.fill('a-demo-journey-password')
  assert.equal(await password.getAttribute('type'), 'password')
  await button('Show password').click()
  assert.equal(await password.getAttribute('type'), 'text')
  assert.equal(await password.inputValue(), 'a-demo-journey-password')
  await button('Hide password').click()
  assert.equal(await password.getAttribute('type'), 'password')
  await button('Sign in').click()
  await page.getByRole('heading', { name: 'Match dashboard' }).waitFor()
  const photo = 'https://lh3.googleusercontent.com/test-display-photo'
  await f.db.User.updateOne(
    { email },
    { $set: { avatarUrl: photo, googleId: 'display-test' } },
  )
  await page.route(photo, (r) =>
    r.fulfill({ path: 'client/public/ground.jpg', contentType: 'image/jpeg' }),
  )
  await page.reload()
  await page.waitForFunction(
    () => document.querySelector('.account-avatar img')?.naturalWidth > 0,
  )
  await page.unroute(photo)
  await page.route(photo, (r) => r.abort())
  await page.reload()
  await page.getByText('JR', { exact: true }).waitFor()
  await f.db.User.updateOne({ email }, { $set: { role: 'admin' } })
  await goto('/admin')
  await page.getByLabel('title', { exact: true }).fill('Editorial browser test')
  await page
    .getByLabel('summary', { exact: true })
    .fill('Test summary from the browser.')
  await page.getByLabel('category', { exact: true }).fill('Match report')
  await page.getByLabel('publisher', { exact: true }).fill('Sports desk')
  await page
    .getByLabel('url', { exact: true })
    .fill('https://example.org/report')
  await page.getByLabel('date', { exact: true }).fill('2026-01-01')
  await button('Save article').click()
  await page.getByText('Article saved', { exact: true }).waitFor()
  assert.equal(
    await f.db.Article.countDocuments({ title: 'Editorial browser test' }),
    1,
  )
  await button('Send myself a test notification').click()
  await goto('/notifications')
  await page.getByText('Your CricIQ test notification arrived.').waitFor()
  await button('Mark read').first().click()
  await goto('/news')
  await page.getByRole('heading', { name: 'Editorial browser test' }).waitFor()
  await goto('/settings')
  await page.getByLabel('Theme', { exact: true }).selectOption('light')
  await page.waitForFunction(
    () => document.documentElement.dataset.theme === 'light',
  )
  await page.getByLabel('Navigation language').selectOption('hi')
  await page
    .getByRole('navigation')
    .getByText('खिलाड़ी', { exact: true })
    .waitFor()
  await page.getByLabel('Navigation language').selectOption('en')
  await page.getByLabel('Theme', { exact: true }).selectOption('dark')
  for (const width of [768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await goto('/players')
    await page.locator('.roster-card').first().waitFor()
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      'Player explorer overflow at ' + width,
    )
    await page.locator('.roster-card a').first().click()
    await page.locator('.record-totals').waitFor()
    if (width === 390)
      await page.screenshot({
        path: 'test-results/profile-mobile.png',
        fullPage: true,
      })
    for (const tab of ['Overview', 'Statistics', 'Matches', 'Analysis']) {
      await button(tab).click()
      await page
        .getByRole('button', { name: tab, pressed: true, exact: true })
        .waitFor()
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        'Player ' + tab + ' overflow at ' + width,
      )
    }
    await goto('/')
    await page.getByText('Demo workspace').waitFor()
    await button('Open navigation').click()
    await page
      .getByRole('dialog')
      .getByRole('link', { name: 'Match centre', exact: true })
      .click()
    await page
      .getByRole('heading', { name: 'Match centre', exact: true })
      .waitFor()
    await button('Completed').click()
    await page.locator('main .match-card').first().click()
    await button('Analysis').click()
    await page.locator('.chart svg.recharts-surface').first().waitFor()
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      'Match overflow at ' + width,
    )
    await goto('/')
    await page.getByText('Demo workspace').waitFor()
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      'Dashboard overflow at ' + width,
    )
    if (width === 390)
      await page.screenshot({
        path: 'test-results/dashboard-mobile.png',
        fullPage: true,
      })
  }
  await page.route('**/api/v1/players?*', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Data temporarily unavailable' }),
    }),
  )
  await goto('/players')
  await page
    .getByRole('alert')
    .getByText('Data temporarily unavailable')
    .waitFor()
  await page.unroute('**/api/v1/players?*')
  await button('Retry').click()
  await page.locator('.roster-card').first().waitFor()
  await goto('/predictions')
  await button('Estimate chase probability').click()
  await page
    .getByRole('heading', { name: /estimated chance of a successful chase/ })
    .waitFor()
  await goto('/compare')
  await page.getByLabel('Visualization').selectOption('Score box plot')
  await page.getByRole('img', { name: 'Score box plot' }).waitFor()
  assert.deepEqual(errors, [])
  console.log(
    'Browser journey passed at 1440, 768, 390 and 320 px. Registration, login, search, profiles, filters, saved data, following, fantasy, quiz, admin publication, notifications, themes, translation, mobile charts and retry verified.',
  )
} finally {
  await browser?.close()
  await f.close()
}

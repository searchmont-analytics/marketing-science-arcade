import { expect, test, type Page } from '@playwright/test'

const labels = ['Budget Boss', 'Attribution Detective', 'Lift Lab', 'Causality Court']
const errors: string[] = []
test.beforeEach(async ({ page }) => {
  errors.length = 0
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
})
test.afterEach(() => {
  expect(errors).toEqual([])
})

const btn = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const slider = (p: Page, name: string) => p.getByRole('slider', { name, exact: true })
const click = (p: Page, s: string) => btn(p, s).click({ timeout: 3500 })
const widthCheck = async (p: Page, label: string) => {
  const extent = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(extent, label + ' has horizontal overflow').toBeLessThanOrEqual(1)
  if (process.env.ARCADE_SHOTS)
    await p.screenshot({ path: '.qa/' + label + p.viewportSize()?.width + '.png', fullPage: true })
}
async function start(p: Page, g: number, l: number) {
  if (g === 4) await p.locator('.boss-card').click()
  else await p.getByRole('button', { name: labels[g] }).click()
  await p.getByLabel('Simulation seed').fill('41239')
  await expect(p.locator('dialog .levels button').nth(l)).toBeEnabled()
  if (g === 0 && l === 0) await widthCheck(p, 'select')
  await p.locator('dialog .levels button').nth(l).click()
  if (g === 0 && l === 0) await widthCheck(p, 'intro')
  await click(p, 'Start round')
  if (l === 0) await widthCheck(p, 'game' + g)
}
async function checkWin(p: Page, g: number, l: number) {
  await expect(p.locator('.summary h2')).toHaveText(g === 4 ? 'CEO defeated!' : 'Level cleared!', {
    timeout: 3000,
  })
  await expect(p.getByText('Simulated ground truth', { exact: true })).toBeVisible()
  if (l === 0) await widthCheck(p, 'win' + g)
  await click(p, 'Return to arcade')
}
async function allocate(p: Page, l: number) {
  await click(p, 'Equal split')
  if (l === 3) {
    await slider(p, 'Email budget').fill('6')
    await click(p, 'Pin Email')
    await slider(p, 'TV budget').fill('33')
  } else {
    await slider(p, 'TV budget').press('ArrowRight')
    await expect(slider(p, 'TV budget')).toHaveValue('21')
  }
  await expect(p.getByText('$0 remaining')).toBeVisible()
  await click(p, 'Launch campaign')
  if (!l) await widthCheck(p, 'ledger')
  for (const s of [
    'Underlying demand',
    'Calendar effect',
    'Prior ads still active',
    ...(l ? ['Competitor shock'] : []),
  ])
    await p.getByRole('button', { name: s }).click()
  await click(p, 'Send forecast')
}
async function audit(p: Page, l: number) {
  const remove = [[4], [0, 4], [0, 2], [3, 4]][l]
  const blind = [4, 0, 0, 4][l]
  const events = p.locator('.event>button')
  for (let k = 0; k < (await events.count()); k++) {
    await events.nth(k).click()
    if (remove.includes(k)) await click(p, 'Remove from credit')
    if (k === blind) await click(p, 'Flag blind spot')
  }
  await click(p, ['Last touch', 'First touch', 'Linear', 'Position-based'][l])
  await click(p, 'File case report')
}
async function experiment(p: Page, l: number) {
  await slider(p, 'Participants').fill('10000')
  await slider(p, 'Treatment share').fill('50')
  if (l >= 2) await p.getByRole('switch', { name: 'Random assignment' }).click()
  if (l === 1 || l === 3) await p.getByRole('switch').last().click()
  await click(p, 'Run experiment')
  const lift = await p.getByRole('heading', { name: /Absolute lift/ }).innerText()
  const estimate = Math.round(parseFloat(lift.replace('Absolute lift', '')) * 20) * 5
  await slider(p, 'Extra orders').fill(String(estimate))
  const interval = await p.locator('.panel .apart strong').first().innerText()
  const [lo, hi] = interval.split(' to ').map((s) => parseFloat(s))
  await click(p, lo > 0 ? 'Roll out' : hi < 0 ? 'Stop' : 'Retest')
  if (!l) await widthCheck(p, 'interval')
  await click(p, 'Seal lab report')
}
async function rule(p: Page, l: number) {
  for (const letter of 'ABC') await click(p, 'Unseal exhibit ' + letter)
  for (const k of [
    [2, 0, 2, 1],
    [2, 0, 2, 1],
    [0, 1, 2, 1],
    [2, 1, 1, 0],
    [2, 0, 2, 1],
  ][l])
    await p.locator('.graph button').nth(k).click()
  if (!l) await widthCheck(p, 'graph')
  await click(p, 'Prepare ruling')
  await p.locator('.stamps button').nth([2, 2, 0, 1, 2][l]).click()
  await p.locator('.choices:not(.stamps) button').nth([0, 1, 2, 1, 0][l]).click()
  await click(p, 'Deliver verdict')
}
async function boss(p: Page) {
  await start(p, 4, 0)
  for (const exhibit of ['Sales tape', 'Journey log', 'MMM forecast'])
    await p.locator('.workspace .panel').last().getByRole('button', { name: exhibit }).click()
  await click(p, 'Submit evidence')
  await click(p, 'Random matched regions')
  await slider(p, 'Comparison share').fill('40')
  await click(p, 'Lock test plan')
  await click(p, 'Equal split')
  await slider(p, 'TV budget').fill('2')
  await slider(p, 'Stress response').press('Home')
  await widthCheck(p, 'bossMix')
  await click(p, 'Commit proposed mix')
  await click(p, 'Report growth, leave cause open')
  await click(p, 'Stage spend and validate')
  await click(p, 'Face the CEO')
  await checkWin(p, 4, 0)
  await p.reload()
  await expect(p.getByRole('button', { name: /Player profile, Chief Science Officer/ })).toBeVisible()
}
for (const width of [1366, 320]) {
  test('play through the cabinets and CEO at ' + width + 'px', async ({ page: p }) => {
    await p.setViewportSize({ width, height: 850 })
    await widthCheck(p, 'start')
    await p.locator('.boss-card').click()
    await expect(p.getByText('Clear one level in every game to unlock')).toBeVisible()
    await p.keyboard.press('Escape')
    for (let g = 0; g < 4; g++) {
      for (let l = 0; l < (width === 320 ? 1 : g === 3 ? 5 : 4); l++) {
        await start(p, g, l)
        await [allocate, audit, experiment, rule][g](p, l)
        await checkWin(p, g, l)
      }
    }
    await p.reload()
    await boss(p)
    await click(p, 'Achievements')
    await expect(p.getByText('Boss Breaker')).toBeVisible()
    await widthCheck(p, 'awards')
    await p.keyboard.press('Escape')
    await click(p, 'Progress map')
    await widthCheck(p, 'map')
    await p.keyboard.press('Escape')
  })
}
test('loss, replay, settings, export, restart and reset', async ({ page: p }) => {
  await start(p, 0, 0)
  await slider(p, 'Email budget').press('End')
  await click(p, 'Launch campaign')
  await p.getByRole('button', { name: 'Current media estimate' }).click()
  await click(p, 'Send forecast')
  await expect(p.getByText('Try again!')).toBeVisible()
  await click(p, 'Replay seed 41239')
  await expect(p.getByText(/Seed 41239/)).toBeVisible()
  await allocate(p, 0)
  await click(p, 'New seed')
  await expect(p.getByText(/Seed 41239/)).toHaveCount(0)
  await click(p, 'Restart')
  await click(p, 'Restart round')
  await click(p, 'Arcade')
  await click(p, 'Leave round')
  await click(p, 'Enable sound')
  await click(p, 'Mute sound')
  await p.locator('.player').click()
  await p.getByRole('switch', { name: 'Skip round tutorials' }).click()
  const download = p.waitForEvent('download')
  await click(p, 'Export progress')
  expect((await download).suggestedFilename()).toBe('marketing-science-arcade.json')
  await p.keyboard.press('Escape')
  await click(p, 'How to play')
  await p.locator('dialog').getByRole('button', { name: 'Quick Play' }).click()
  await expect(p.locator('.stage')).toBeVisible()
  await p.getByRole('navigation').getByRole('button', { name: 'Field Guide' }).click()
  await p.locator('dialog summary').first().click()
  await p.keyboard.press('Escape')
  await p.locator('.player').click()
  await click(p, 'Reset progress')
  await click(p, 'Reset progress')
  await p.reload()
  await expect(p.getByText('0 XP', { exact: true })).toBeVisible()
})

test('all walkthroughs work at phone width without motion or unlocking the CEO', async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 660 })
  await click(p, 'How to play')
  const deck = p.locator('.tour-deck')
  const demo = deck.locator('.demo-screen')
  const tours = ['Arcade', ...labels, 'Final Boss']
  const endings = ['CEO unlocked!', '$6,941,684', 'Flagged', 'Retest', 'MISLEADING', 'CEO defeated!']
  for (const [i, name] of tours.entries()) {
    await p.locator('.tour-picker').getByRole('button', { name, exact: true }).click()
    const count = [3, 3, 3, 4, 3, 4][i]
    await expect(deck.locator('.tour-dots button')).toHaveCount(count)
    for (let k = 0; k < count; k++) {
      await expect(deck.locator('[aria-current=step]')).toHaveText(String(k + 1))
      await expect(demo).toBeVisible()
      await expect(deck.locator('.tour-tip')).not.toBeEmpty()
      expect(await p.locator('dialog').evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(1)
      if (k < count - 1) await click(p, 'Next')
    }
    await expect(demo).toContainText(endings[i])
    await click(p, 'First')
    await expect(deck.locator('[aria-current=step]')).toHaveText('1')
  }
  await p.getByText('Written instructions').click()
  await expect(p.locator('.tour .hint p').first()).toBeVisible()
  await click(p, 'View final boss')
  await expect(p.getByText('Clear one level in every game to unlock')).toBeVisible()
  await p.keyboard.press('Escape')
  await expect(p.locator('.player')).toContainText('0 XP')
})

test('tour controls preserve a live run and support keyboard navigation', async ({ page: p }) => {
  await click(p, 'How to play')
  await p.locator('.tour-picker').getByRole('button', { name: 'Lift Lab' }).click()
  await click(p, 'Choose a level')
  await p.locator('dialog .levels button').first().click()
  await click(p, 'Skip tutorial')
  await slider(p, 'Participants').fill('8400')
  await slider(p, 'Treatment share').fill('60')
  await click(p, 'Tutorial')
  await click(p, 'Next')
  await expect(p.locator('.demo-screen')).toContainText('+240 orders')
  await p.keyboard.press('ArrowRight')
  await expect(p.locator('.tour-notes h3')).toHaveText('Check the entire interval')
  await p.keyboard.press('ArrowLeft')
  await expect(p.locator('.tour-notes h3')).toHaveText('Turn lift into orders')
  await click(p, 'Continue')
  await expect(slider(p, 'Participants')).toHaveValue('8400')
  await expect(slider(p, 'Treatment share')).toHaveValue('60')
  await click(p, 'Tutorial')
  await p.keyboard.press('Escape')
  await expect(slider(p, 'Participants')).toHaveValue('8400')
})

test('animated example plays, pauses, resumes, advances and replays', async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await click(p, 'How to play')
  await p.locator('.tour-picker').getByRole('button', { name: 'Budget Boss' }).click()
  await click(p, 'Play all')
  await click(p, 'Pause')
  const demo = p.locator('.demo-screen')
  await expect(demo).toContainText('$412k')
  await click(p, 'Resume')
  await expect(demo).toContainText('$505k', { timeout: 6000 })
  await expect(p.locator('.tour-notes h3')).toHaveText('Spot diminishing returns', { timeout: 12000 })
  await click(p, 'Previous step')
  await expect(demo).toContainText('$505k', { timeout: 6000 })
  await click(p, 'Replay step')
  await expect(demo).toContainText('$412k')
  await expect(p.locator('.watch')).toHaveText('Play all')
})

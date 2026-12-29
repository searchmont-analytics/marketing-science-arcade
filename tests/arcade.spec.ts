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
  const clipped = await p
    .locator('dialog, .panel, .levels, .stats, .choices, .credit-line, .graph, .tour-controls, .tour-nav')
    .evaluateAll((nodes) => nodes.filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.className))
  expect(clipped, label + ' has clipped content').toEqual([])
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
  const prices = p.locator('.ledger strong')
  const rightEdges = () => prices.evaluateAll((items) => items.map((n) => n.getBoundingClientRect().right))
  const before = await rightEdges()
  if (!l) await widthCheck(p, 'ledger')
  for (const s of [
    'Underlying demand',
    'Calendar effect',
    'Prior ads still active',
    ...(l ? ['Competitor shock'] : []),
  ])
    await p.getByRole('button', { name: s }).click()
  expect(await rightEdges()).toEqual(before)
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
  if (p.viewportSize()?.width === 320) {
    await p.locator('.exhibits-list button').last().scrollIntoViewIfNeeded()
    await expect(p.locator('.filing-slot')).toBeInViewport({ ratio: 1 })
    await expect(p.locator('.filing-slot')).toContainText('3/3 filed')
    await click(p, 'Review board brief')
    await expect(btn(p, 'Submit evidence')).toBeInViewport({ ratio: 1 })
  }
  await click(p, 'Submit evidence')
  await click(p, 'Random matched regions')
  await slider(p, 'Comparison share').fill('40')
  await click(p, 'Lock test plan')
  await click(p, 'Equal split')
  if (p.viewportSize()?.width === 320) {
    await expect(p.locator('.mobile-profit')).toBeVisible()
    await expect(p.locator('.mobile-profit .move-delta b')).toHaveText(/^[+-]?\$[0-9,]+$/)
  }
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
    for (const row of await p.locator('dialog .stars').all()) {
      const lines = await row
        .locator('svg')
        .evaluateAll((stars) => new Set(stars.map((star) => star.getBoundingClientRect().top)).size)
      expect(lines).toBe(1)
    }
    await p.keyboard.press('Escape')
  })
}
test.describe('phone mixer', () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 710 } })

  test('profit and all five controls fit together and show the change over a whole drag', async ({
    page: p,
  }) => {
    await start(p, 0, 0)
    const mixer = p.locator('.mixer')
    const board = mixer.locator('.mobile-profit')
    const delta = board.locator('.move-delta b')
    const current = async () => Number((await board.locator('strong').innerText()).replace(/[^0-9-]/g, ''))
    const align = async (offset: number) =>
      mixer.evaluate((m, y) => window.scrollBy(0, m.getBoundingClientRect().top + y), offset)
    const fits = async () => {
      await expect(board).toBeInViewport({ ratio: 1 })
      await expect(mixer.getByRole('slider')).toHaveCount(5)
      const clear = await mixer.locator('input, .pin').evaluateAll((controls) =>
        controls.every((el) => {
          const { x, y, width, height } = el.getBoundingClientRect()
          return (
            y >= 0 &&
            y + height <= innerHeight &&
            height >= 44 &&
            el.contains(document.elementFromPoint(x + width / 2, y + height / 2))
          )
        }),
      )
      expect(clear).toBe(true)
    }
    await align(-6)
    await fits()
    await expect(mixer.locator('.mobile-breakdown')).toBeInViewport({ ratio: 1 })
    await expect(p.getByRole('meter', { name: 'Profit target' })).toHaveCount(1)
    expect(await current()).toBe(411534)
    await btn(p, 'Equal split').tap()
    expect(await current()).toBe(582038)
    await expect(delta).toHaveText('+$170,504')
    await expect(board).toContainText('$5,271 above target')
    const tv = slider(p, 'TV budget')
    const r = (await tv.boundingBox())!
    const dragTV = (value: number, steps: number) =>
      p.mouse.move(r.x + 10.5 + ((r.width - 21) * value) / 100, r.y + r.height / 2, { steps })
    await dragTV(20, 1)
    await p.mouse.down()
    await dragTV(35, 5)
    await expect(tv).toHaveValue('35')
    expect(await current()).toBe(593664)
    await expect(delta).toHaveText('+$11,626')
    await dragTV(60, 12)
    expect(await current()).toBe(437156)
    await expect(delta).toHaveText('-$144,882')
    await expect(board).toContainText('$139,611 to go')
    await dragTV(35, 1)
    expect(await current()).toBe(593664)
    await dragTV(20, 8)
    expect(await current()).toBe(582038)
    await expect(delta).toHaveText('$0')
    expect(
      await mixer
        .getByRole('slider')
        .evaluateAll((inputs) => inputs.map((el) => (el as HTMLInputElement).value)),
    ).toEqual(['20', '20', '20', '20', '20'])
    await p.mouse.up()
    await p.setViewportSize({ width: 320, height: 568 })
    await align(110)
    await fits()
    await btn(p, 'Pin TV').tap()
    const pinned = await tv.inputValue()
    await align(315)
    const last = slider(p, 'Events budget')
    const before = await current()
    await last.tap({ position: { x: 145, y: 20 } })
    const change = (await current()) - before
    expect(change).not.toBe(0)
    await expect(delta).toHaveText((change > 0 ? '+$' : '-$') + Math.abs(change).toLocaleString('en-US'))
    await expect(tv).toHaveValue(pinned)
    await expect(board).toBeInViewport({ ratio: 1 })
    await expect(last).toBeInViewport({ ratio: 1 })
    await widthCheck(p, 'phoneMixer')
  })
})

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
  await click(p, 'Enable sound effects')
  await click(p, 'Mute sound effects')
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

test('tutorial art stays inside the cards and clear of labels and the mobile heading', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 676 })
  await click(p, 'How to play')
  const demo = p.locator('.demo-screen')
  const cards = demo.locator('.demo-card')
  await expect(cards).toHaveCount(4)
  await expect(demo.locator('foreignObject')).toHaveCount(0)
  for (const width of [390, 320, 430, 1366]) {
    await p.setViewportSize({ width, height: 676 })
    const aligned = await cards.evaluateAll((nodes) =>
      nodes.every((card) => {
        const frame = card.querySelector('rect')!.getBoundingClientRect()
        const art = card.querySelector('image')!
        const clip = card.querySelector('clipPath')!
        const border = art.parentElement!.querySelector('rect')!.getBoundingClientRect()
        return (
          art.getAttribute('clip-path') === 'url(#' + clip.id + ')' &&
          frame.left < border.left &&
          frame.top < border.top &&
          border.bottom < frame.bottom &&
          [...card.querySelectorAll('text')].every((label) => {
            const text = label.getBoundingClientRect()
            return border.right + 2 <= text.left && text.right < frame.right
          })
        )
      }),
    )
    expect(aligned, 'artwork at ' + width + 'px').toBe(true)
  }
  await p.setViewportSize({ width: 390, height: 676 })
  await click(p, 'Step 3. Face the CEO')
  await expect(demo.locator('image')).toHaveCount(5)
  const heading = (await p.locator('dialog .modal-top').boundingBox())!
  expect((await demo.boundingBox())!.y).toBeGreaterThan(heading.y + heading.height)
  await p.locator('.tour-picker').getByRole('button', { name: 'Final Boss' }).click()
  await p.locator('.tour-dots button').last().click()
  await expect(demo.locator('image')).toHaveAttribute('href', './cast.webp')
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
      const clippedLabels = await demo.evaluate((svg) => {
        const bounds = svg.getBoundingClientRect()
        return [...svg.querySelectorAll('text')]
          .filter((label) => {
            const box = label.getBoundingClientRect()
            return (
              box.left < bounds.left ||
              box.top < bounds.top ||
              box.right > bounds.right ||
              box.bottom > bounds.bottom
            )
          })
          .map((label) => label.textContent)
      })
      expect(clippedLabels, name + ' step ' + (k + 1)).toEqual([])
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
  await p.getByText('Voice transcript').click()
  await expect(p.locator('.tour-transcript p')).toHaveCount(4)
  await expect(p.locator('.tour-transcript')).toContainText('Turns out even Max has limits.')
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

test.describe('phone tutorial player', () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 320, height: 568 } })
  test('captions, slides and controls stay together before and during a round', async ({ page: p }) => {
    const visible = async () => {
      const player = p.locator('.tour-film')
      await expect(player.locator('.tour-caption')).toBeVisible()
      // WebKit rounds SVG intersection ratios. Check the entire frame and
      // hit-test the controls to catch overlays as well as clipped edges.
      await expect
        .poll(() =>
          player.evaluate((node) => {
            const box = node.getBoundingClientRect()
            const dialog = node.closest('dialog')?.getBoundingClientRect()
            return (
              box.top >= (dialog?.top ?? 0) &&
              box.bottom <= (dialog?.bottom ?? innerHeight) &&
              [...node.querySelectorAll('.tour-controls button')].every((button) => {
                const { x, y, width, height } = button.getBoundingClientRect()
                return button.contains(document.elementFromPoint(x + width / 2, y + height / 2))
              })
            )
          }),
        )
        .toBe(true)
      const film = (await player.boundingBox())!
      const nav = (await p.locator('.tour-nav').boundingBox())!
      if (p.viewportSize()!.width > p.viewportSize()!.height)
        expect(nav.x).toBeGreaterThan(film.x + film.width)
      else expect(nav.y).toBeGreaterThan(film.y + film.height)
    }
    await expect(p.locator('footer .creator')).toContainText('Travis McCormack')
    await expect(p.locator('footer .creator')).toContainText('Searchmont Analytics')
    await btn(p, 'How to play').tap()
    await btn(p, 'Captions').tap()
    await visible()
    await p.setViewportSize({ width: 568, height: 320 })
    await p.locator('.tour-picker').getByRole('button', { name: 'Lift Lab' }).tap()
    await visible()
    await btn(p, 'Choose a level').tap()
    await p.locator('.levels button').first().tap()
    await visible()
    await p.setViewportSize({ width: 390, height: 676 })
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await btn(p, 'Next').tap()
    await visible()
    await btn(p, 'Start round').tap()
    await p.setViewportSize({ width: 844, height: 390 })
    await btn(p, 'Tutorial').tap()
    await visible()
    await btn(p, 'Continue').tap()
    await expect(p.locator('.experiment')).toBeVisible()
  })
})

test('animated example plays, pauses, resumes, advances and replays', async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await click(p, 'How to play')
  await p.locator('.tour-picker').getByRole('button', { name: 'Budget Boss' }).click()
  await click(p, 'Play all')
  const voice = p.locator('.tour-film audio')
  await expect.poll(() => voice.evaluate((a) => (a as HTMLAudioElement).currentTime)).toBeGreaterThan(0.1)
  await click(p, 'Pause')
  await expect(voice).toHaveJSProperty('paused', true)
  const demo = p.locator('.demo-screen')
  await expect(demo).toContainText('$412k')
  await click(p, 'Resume')
  await expect(voice).toHaveJSProperty('paused', false)
  await expect(demo).toContainText('$505k', { timeout: 9000 })
  await expect(voice).toHaveAttribute('src', './voices/budget-1.mp3')
  await expect(p.locator('.tour-notes h3')).toHaveText('Spot diminishing returns', { timeout: 12000 })
  await expect(voice).toHaveAttribute('src', './voices/budget-2.mp3')
  await expect(voice).toHaveJSProperty('paused', false)
  await click(p, 'Previous step')
  await expect(demo).toContainText('$505k', { timeout: 9000 })
  await click(p, 'Replay step')
  await expect(demo).toContainText('$412k')
  expect(await voice.evaluate((a) => (a as HTMLAudioElement).currentTime)).toBeLessThan(1)
  await expect(p.locator('.watch')).toHaveText('Play all')
})

test('every slide plays its own recording with a matching guide and captions on mobile', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 680 })
  await click(p, 'How to play')
  const media = p.locator('.tour-film audio')
  await expect(media).not.toHaveAttribute('src')
  await click(p, 'Listen')
  await click(p, 'Captions')
  const tours = ['arcade', 'budget', 'detective', 'lab', 'court', 'boss']
  const clips = new Set<string>()
  for (const [i, tour] of tours.entries()) {
    await p.locator('.tour-picker button').nth(i).click()
    const count = await p.locator('.tour-dots button').count()
    for (let k = 1; k <= count; k++) {
      if (k > 1) await click(p, 'Next')
      const src = './voices/' + tour + '-' + k + '.mp3'
      await expect(media).toHaveAttribute('src', src)
      await expect
        .poll(() => media.evaluate((a) => (a as HTMLAudioElement).currentTime))
        .toBeGreaterThan(0.02)
      await expect(media).toHaveJSProperty('paused', false)
      expect(await media.evaluate((a) => (a as HTMLAudioElement).duration)).toBeGreaterThan(9)
      const speaker = await p.locator('.tour-tip b').innerText()
      await expect(p.locator('.tour-caption')).toContainText(speaker)
      expect(
        await p.locator('.tour-controls').evaluate((n) => n.scrollWidth - n.clientWidth),
      ).toBeLessThanOrEqual(1)
      clips.add(src)
    }
  }
  expect(clips.size).toBe(20)
  const playing = await media.elementHandle()
  await p.keyboard.press('Escape')
  expect(await playing!.evaluate((a) => (a as HTMLAudioElement).paused)).toBe(true)
})

test('single-step narration, saved mute, captions and mid-round help are independent of effects', async ({
  page: p,
}) => {
  await click(p, 'How to play')
  await click(p, 'Listen')
  await click(p, 'Captions')
  const media = p.locator('.tour-film audio')
  await expect(p.locator('.tour-caption')).toContainText('I’m Glitch')
  await expect.poll(() => media.evaluate((a) => (a as HTMLAudioElement).currentTime)).toBeGreaterThan(0.05)
  await click(p, 'Pause')
  const at = await media.evaluate((a) => (a as HTMLAudioElement).currentTime)
  await expect(media).toHaveJSProperty('paused', true)
  await click(p, 'Resume')
  await expect.poll(() => media.evaluate((a) => (a as HTMLAudioElement).currentTime)).toBeGreaterThan(at)
  await expect(p.locator('.tour-caption')).toContainText('Pick a game')
  await click(p, 'Mute voice')
  await expect(media).toHaveJSProperty('paused', true)
  await p.reload()
  await click(p, 'How to play')
  await click(p, 'Play all')
  await expect(media).not.toHaveAttribute('src')
  await expect(p.locator('.tour-caption')).toBeVisible()
  await click(p, 'Listen')
  await p.keyboard.press('Escape')
  await expect(btn(p, 'Enable sound effects')).toBeVisible()
  await p.locator('.game-card').first().click()
  await p.locator('.levels button').first().click()
  await expect(media).toHaveJSProperty('paused', false)
  await p.locator('.player').click()
  await expect(media).toHaveJSProperty('paused', true)
  await p.keyboard.press('Escape')
  await expect(media).toHaveJSProperty('paused', false)
  const intro = await media.elementHandle()
  await click(p, 'Start round')
  expect(await intro!.evaluate((a) => (a as HTMLAudioElement).paused)).toBe(true)
  await click(p, 'Tutorial')
  await expect(media).toHaveJSProperty('paused', false)
  const help = await media.elementHandle()
  await click(p, 'Continue')
  expect(await help!.evaluate((a) => (a as HTMLAudioElement).paused)).toBe(true)
})

test('blocked playback falls back to captions and accepts a retry', async ({ page: p }) => {
  await p.evaluate(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      return Promise.reject(new DOMException('Gesture required', 'NotAllowedError'))
    }
    document.addEventListener(
      'retry-voice',
      () => {
        HTMLMediaElement.prototype.play = play
      },
      { once: true },
    )
  })
  await click(p, 'How to play')
  await click(p, 'Listen')
  await expect(p.getByRole('status')).toContainText('Voice unavailable')
  await expect(p.locator('.tour-caption')).toContainText('Pick a game')
  await p.evaluate(() => document.dispatchEvent(new Event('retry-voice')))
  await click(p, 'Retry voice')
  await expect
    .poll(() => p.locator('.tour-film audio').evaluate((a) => (a as HTMLAudioElement).currentTime))
    .toBeGreaterThan(0.05)
  await expect(p.locator('.tour-fallback')).toHaveCount(0)
})

/* global window, document, innerWidth, console, OscillatorNode, performance, requestAnimationFrame, MutationObserver */
import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 4187, open: false } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch().catch(err => { server.httpServer.close(); throw err })
const pages = ['home', 'about', 'projects', 'skills', 'experience', 'contact']
const headings = {
  home: 'Think.Build.Refine.',
  about: 'kajal@portfolio: ~/about',
  projects: 'Projects',
  skills: 'Skills TLDR..',
  experience: 'Experience, Honors & Education',
  contact: "Let's work together",
}
const sizes = [[1363,936],[390,844],[1920,1080],[1440,900],[1280,720],[768,1024],[375,812],[844,390],[320,640]]
const errors = []

async function openPage(width, height, reduced = true) {
  const page = await browser.newPage({
    viewport: {width, height}, hasTouch: width <= 844,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(7000)
  if (!reduced) await page.addInitScript(expected => {
    // Observe from navigation start so even slow screenshots cannot miss
    // the intermediate frames, and require a fresh reveal on every entry.
    const observer = new MutationObserver(() => {
      const panel = document.querySelector('.slide:not([inert]) section')
      const title = panel?.querySelector('h1,h2')
      if (!title) return
      const name = panel.getAttribute('aria-label')
      if (window.reveal?.name !== name) window.reveal = { name }
      if (title.textContent !== expected[name] && !window.reveal.height) {
        window.reveal.height = title.getBoundingClientRect().height
        window.reveal.label = title.getAttribute('aria-label')
      }
      if (window.reveal.height && title.textContent === expected[name]) window.reveal.done = true
    })
    observer.observe(document, {childList:true, characterData:true, subtree:true, attributeFilter:['inert']})
  }, headings)
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()) })
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  return page
}
async function checkPage(page, name) {
  await page.waitForSelector('nav [aria-current][href="#' + name + '"]', {state: 'attached'})
  await page.waitForFunction(name => {
    const section = document.querySelector('section.' + name)
    return !section.closest('[inert]') && Math.abs(section.getBoundingClientRect().right - innerWidth) < 1
  }, name)
  assert.equal(await page.locator('.slide:not([inert])').count(), 1)
}

async function capture(width, height) {
  const p = await openPage(width, height)
  const dir = width === 1363 || width === 390 ? 'previews/' : 'tmp/checks/'
  const shot = name => p.screenshot({path: dir + width + '-' + name + '.png'})
  await p.goto(url)
  await p.waitForSelector('.hero canvas[data-ready]')
  await p.evaluate(() => document.fonts.ready)
  const heroCanvas = p.locator('.hero canvas')
  if (width === 1363) {
    assert.ok((await heroCanvas.boundingBox()).width > 550)
    const still = await heroCanvas.evaluate(canvas => canvas.toDataURL())
    await p.waitForTimeout(450)
    assert.ok(still === await heroCanvas.evaluate(canvas => canvas.toDataURL()), 'Reduced motion should freeze the portrait')
  }
  if (width <= 768) {
    await p.locator('.menu').click()
    await p.waitForSelector('nav.open')
    await shot('menu')
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('nav').isVisible(), false)
    await p.locator('.menu').blur()
  }
  for (const name of pages) {
    if (name !== 'home') {
      if (width <= 768) await p.locator('.menu').click()
      await p.locator('nav [href="#' + name + '"]').click()
      await p.mouse.move(2,2)
    }
    await checkPage(p,name)
    assert.equal(await p.locator('.' + name + ' :is(h1,h2)').textContent(), headings[name])
    if (name === 'contact') await p.waitForSelector('.frame [data-ready]')
    const overflow = await p.locator('.panel.' + name).evaluate(el => {
      const bounds = el.getBoundingClientRect()
      return [...el.querySelectorAll('a,button,h1,h2,h3,p,li,.portrait,.card')].filter(node => {
        const box = node.getBoundingClientRect()
        return box.width && (box.left < bounds.left - 1 || box.right > bounds.right + 1 || node.scrollWidth > node.clientWidth + 2 && node.clientWidth > 0)
      }).map(node => node.className + ' ' + node.textContent.slice(0,40))
    })
    assert.deepEqual(overflow, [], width + ' ' + name + ' overflow ' + overflow)
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
    await shot(name)
    if (name === 'experience') {
      const panel = p.locator('section.experience')
      await p.locator('.slide:not([inert]) .scrollbar button').last().click()
      assert.ok(await panel.evaluate(el => el.scrollTop > 0))
      await panel.evaluate(el => { el.scrollTop = 0 })
    }
    if (name === 'contact' && width === 390) {
      await p.locator('.contact').evaluate(el => { el.scrollTop = el.scrollHeight })
      await shot('contact-links')
    }
  }
  assert.equal(await p.locator('canvas[data-ready]').count(), 2)
  assert.ok(await p.evaluate(() => [...document.images].every(im => im.complete && im.naturalWidth)))
  const destinations = await p.locator('main a').evaluateAll(links => links.map(a => a.href))
  assert.equal(destinations.length, 11)
  const profile = p.locator('.milestone').filter({hasText: '200+ programming problems'}).getByRole('link', {name: /Kajal__19/, includeHidden: true})
  assert.equal(await profile.getAttribute('href'), 'https://leetcode.com/u/Kajal__19/')
  assert.equal(await profile.getAttribute('target'), '_blank')
  assert.equal(await p.locator('nav a').count(), 6)
  assert.equal(await p.locator('section.panel').count(), 6)
  assert.equal(await p.locator('a.project').first().getAttribute('href'), 'https://flipzon-o7ul.onrender.com/')
  assert.equal(await p.locator('a.project').first().getAttribute('target'), '_blank')
  assert.equal(await p.locator('nav a[href="#blog"]').count(), 0)
  assert.ok(destinations.every(href => href.startsWith('https://') || href.startsWith('mailto:')))
  assert.ok(destinations.includes('https://wa.me/917009586754'))
  assert.ok(destinations.includes('https://www.linkedin.com/in/kajaldwivedi19'))
  assert.ok(destinations.includes('mailto:kajaldwivedi10f30271.17@gmail.com'))
  assert.equal(await p.evaluate(() => document.getAnimations().length), 0)
  await p.close()
  console.log(width, height, 'all panels passed')
}

async function checkReveal(page, name) {
  const target = page.locator('section.' + name + ' :is(h1,h2)')
  const expected = headings[name]
  const label = name === 'home' ? 'Think. Build. Refine.' : expected
  await page.waitForFunction(name => window.reveal?.name === name && window.reveal.done, name)
  const reveal = await page.evaluate(() => window.reveal)
  assert.equal(reveal.label, label)
  assert.equal(await target.textContent(), expected)
  assert.equal((await target.boundingBox()).height, reveal.height)
}

async function interactions() {
  const p = await openPage(1363,936,false)
  await p.addInitScript(() => {
    window.notes = 0
    document.addEventListener('transitionrun', event => {
      if (event.target.matches('.track') && event.propertyName === 'transform') window.slideStarted = true
    })
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function(...args) { window.notes++; return start.apply(this, args) }
  })
  await p.goto(url)
  await p.waitForSelector('h1')
  await p.screenshot({path:'tmp/checks/loading.png'})
  await p.waitForSelector('.copy .cursor')
  await checkReveal(p,'home')
  assert.equal(await p.locator('h1').textContent(), 'Think.Build.Refine.')
  assert.equal(await p.locator('.copy .sr-only').first().textContent(), 'I’m Kajal, a software engineer.')
  assert.equal(await p.evaluate(() => window.notes),0)
  const background = () => p.locator('.background').evaluate(c => c.toDataURL())
  const before = await background()
  const portrait = p.locator('.hero canvas')
  await portrait.evaluate(canvas => {
    window.originalPixels = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
  })
  async function checkSubtleChange() {
    const fraction = await portrait.evaluate(canvas => {
      const pixels = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
      let changed = 0
      for (let i=3; i<pixels.length; i+=4) {
        if (pixels[i] !== window.originalPixels[i]) changed++
      }
      return changed / (pixels.length/4)
    })
    console.log('Portrait pixels changed', (fraction*100).toFixed(2) + '%')
    assert.ok(fraction > 0 && fraction < .025, 'Only scattered characters should change')
  }
  const fps = await p.evaluate(async () => {
    const start = performance.now()
    let frames = 0
    while (performance.now() - start < 1000) {
      await new Promise(requestAnimationFrame)
      frames++
    }
    return Math.round(frames * 1000 / (performance.now()-start))
  })
  console.log('Headless animation frames per second', fps)
  assert.ok(before !== await background())
  await checkSubtleChange()
  const bounds = await portrait.boundingBox()
  await p.mouse.move(bounds.x + 32, bounds.y + bounds.height/2)
  await p.waitForTimeout(650)
  await checkSubtleChange()
  await p.mouse.move(bounds.x + bounds.width - 32, bounds.y + bounds.height/2)
  await p.waitForTimeout(650)
  await checkSubtleChange()
  await p.locator('.actions button').first().click()
  await p.waitForFunction(() => window.slideStarted)
  await p.screenshot({path:'tmp/checks/transition.png'})
  await checkPage(p,'projects')
  await checkReveal(p,'projects')
  for (const name of ['skills','experience','contact','projects']) {
    await p.locator('nav a[href="#' + name + '"]').click()
    await checkPage(p,name)
    await checkReveal(p,name)
  }
  await p.locator('.project').first().hover()
  await p.waitForTimeout(250)
  await p.screenshot({path:'tmp/checks/hover.png'})
  await p.keyboard.press('ArrowLeft')
  await checkPage(p,'about')
  await checkReveal(p,'about')
  await p.waitForSelector('.directories:visible')
  assert.ok(await p.evaluate(() => window.notes > 10))
  await p.locator('.sfx').click()
  const count = await p.evaluate(() => window.notes)
  await p.locator('.brand').click()
  await checkPage(p,'home')
  await checkReveal(p,'home')
  await p.getByRole('button',{name:'Get in Touch'}).click()
  await checkPage(p,'contact')
  assert.equal(await p.evaluate(() => window.notes), count)
  await p.reload()
  await checkPage(p,'contact')
  assert.equal(await p.locator('.sfx').getAttribute('aria-pressed'),'false')
  await p.locator('.sfx').click()
  await p.goBack()
  await checkPage(p,'home')
  await p.mouse.move(750,350)
  await p.mouse.wheel(135,0)
  await checkPage(p,'about')
  for(let i=0;i<3;i++) await p.keyboard.press('ArrowRight')
  await checkPage(p,'experience')
  await p.mouse.wheel(0,480)
  await p.waitForFunction(() => document.querySelector('.experience').scrollTop > 0)
  await checkPage(p,'experience')
  await p.keyboard.press('ArrowRight')
  await checkPage(p,'contact')
  await p.keyboard.press('ArrowLeft')
  await checkPage(p,'experience')
  await p.close()

  const mobile = await openPage(390,844,false)
  await mobile.goto(url)
  await mobile.waitForSelector('.hero [data-ready]')
  const client = await mobile.context().newCDPSession(mobile)
  async function swipe(x,y,dx,dy) {
    for (let i=0;i<=6;i++) await client.send('Input.dispatchTouchEvent', {
      type: i ? 'touchMove' : 'touchStart', touchPoints: [{x:x+i*dx/6,y:y+i*dy/6}],
    })
    await client.send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]})
  }
  await swipe(340,400,-245,5)
  await checkPage(mobile,'about')
  await swipe(315,345,-205,9)
  await checkPage(mobile,'projects')
  await checkReveal(mobile,'projects')
  await swipe(214,620,-22,-320)
  await mobile.waitForFunction(() => document.querySelector('.projects').scrollTop > 0)
  await checkPage(mobile,'projects')
  await swipe(62,365,210,10)
  await checkPage(mobile,'about')
  await mobile.close()
  console.log('Animations, navigation, sound, touch and scrolling passed')
}

try {
  await mkdir('tmp/checks',{recursive:true})
  await mkdir('previews',{recursive:true})
  await interactions()
  for (const [width,height] of sizes) await capture(width,height)
  assert.deepEqual(errors,[])
  console.log('No browser or resource errors')
} finally {
  await browser.close()
  server.httpServer.close()
}

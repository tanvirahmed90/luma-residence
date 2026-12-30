import '@fontsource/pinyon-script'
import '@fontsource-variable/archivo/wdth.css'
import './style.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { drawBloom } from './bloom.js'

// Change this to the address that should receive enquiries.
const CONTACT_EMAIL = 'hello@example.com'

gsap.registerPlugin(ScrollTrigger, SplitText)
const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

const lenis = calm ? null : new Lenis({ lerp: 0.09 })
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
const goTo = (target) => (lenis ? lenis.scrollTo(target, { duration: 1.6, force: true }) : typeof target === 'number' ? scrollTo(0, target) : target.scrollIntoView())

const blooms = () => $$('.bloom').forEach((c, i) => drawBloom(c, i + 1))
blooms()
let lastW = innerWidth
addEventListener('resize', () => {
  if (innerWidth === lastW) return
  lastW = innerWidth
  blooms()
})
$('[data-year]').textContent = new Date().getFullYear()

// --- Hero -------------------------------------------------------------
$$('[data-time]').forEach((b) =>
  b.addEventListener('click', () => {
    $('#hero').classList.toggle('is-night', b.dataset.time === 'night')
    $$('[data-time]').forEach((x) => x.setAttribute('aria-pressed', x === b))
  }),
)
gsap
  .timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: true } })
  .fromTo('.hero-photo', { yPercent: 58, scale: 1.12 }, { yPercent: 0, scale: 1, ease: 'none', duration: 0.65 }, 0)
  .to('.hero-copy', { yPercent: -75, ease: 'none', duration: 0.6 }, 0)
  .to('.hero-copy', { autoAlpha: 0, duration: 0.2 }, 0.3)
  .fromTo('.hero-cta', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, 0.6)
  .to({}, { duration: 0.2 })

// --- Sliders ------------------------------------------------------------
$$('.slider').forEach((el) => {
  const slides = $$('.slide', el)
  let at = 0
  const show = (i) => {
    at = (i + slides.length) % slides.length
    slides.forEach((s, j) => s.classList.toggle('on', j === at))
    $('[data-now]', el).textContent = at + 1
    $('[data-bar]', el).style.transform = `translateX(${at * 100}%)`
  }
  $('[data-prev]', el).addEventListener('click', () => show(at - 1))
  $('[data-next]', el).addEventListener('click', () => show(at + 1))
  let x0 = null
  el.addEventListener('pointerdown', (e) => (x0 = e.clientX))
  el.addEventListener('pointerup', (e) => {
    if (x0 !== null && Math.abs(e.clientX - x0) > 60) show(at + (e.clientX < x0 ? 1 : -1))
    x0 = null
  })
  el.addEventListener('dragstart', (e) => e.preventDefault())
})

// --- Horizontal story (desktop only) ----------------------------------------
const mm = gsap.matchMedia()
mm.add('(min-width: 801px)', () => {
  const track = $('.track')
  const dist = () => track.scrollWidth - innerWidth
  const move = gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: { trigger: '#story', pin: true, scrub: true, start: 'top top', end: () => `+=${dist()}`, invalidateOnRefresh: true },
  })
  gsap.from('.stagger span', { x: (i) => 120 + i * 90, ease: 'none', scrollTrigger: { trigger: '#location', containerAnimation: move, start: 'left right', end: 'left 20%', scrub: true } })
  gsap.to('.route path', { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '#distance', containerAnimation: move, start: 'left 70%', end: 'left 5%', scrub: true } })
})

// --- Amenities ------------------------------------------------------------
const amSection = $('#amenities')
const amCount = $$('.am-img').length
const setAm = (i) => ['.am-img', '.am-list button', '.am-text > div'].forEach((s) => $$(s).forEach((e, j) => e.classList.toggle('on', j === i)))
const amST = ScrollTrigger.create({
  trigger: amSection,
  start: 'top top',
  end: 'bottom bottom',
  onUpdate: (s) => setAm(Math.min(amCount - 1, Math.floor(s.progress * amCount))),
})
$$('[data-am]').forEach((b) => b.addEventListener('click', () => goTo(amST.start + ((+b.dataset.am + 0.5) / amCount) * (amST.end - amST.start))))

// --- Parallax and text reveals --------------------------------------------------
if (!calm) {
  $$('.par').forEach((el) => gsap.fromTo(el, { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: el.parentElement, scrub: true } }))
  document.fonts.ready.then(() => {
    $$('.reveal').forEach((el) => {
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 1.1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }),
      })
    })
    ScrollTrigger.refresh()
  })
}

// --- Fixed UI: tone and scroll percentage -------------------------------------------
const ui = $('.ui')
const toned = $$('main [data-tone]')
const bar = $('.progress span')
const toneAt = (y) => {
  let tone = 'light'
  for (const el of toned) {
    const r = el.getBoundingClientRect()
    // Arched sections only cover the edges once their curve has passed.
    const top = r.top + (el.classList.contains('arch') ? innerWidth * 0.12 : 0)
    if (top <= y && r.bottom > y) tone = el.dataset.tone
  }
  return tone
}
const update = () => {
  ui.dataset.tone = toneAt(innerHeight * 0.1)
  ui.dataset.side = toneAt(innerHeight * 0.55)
  const p = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))
  bar.textContent = Math.round(p * 100)
  bar.style.top = `${p * 100}%`
}
addEventListener('scroll', update, { passive: true })
ScrollTrigger.addEventListener('refresh', update)
update()

// --- Dialogs and links ---------------------------------------------------------
const form = $('#booking form')
document.addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]')
  if (open) {
    if (open.dataset.home) form.message.value = `I would like to know more about the ${open.dataset.home}.`
    $(`#${open.dataset.open}`).showModal()
    lenis?.stop()
  }
  if (e.target.closest('[data-close]') || e.target.matches('dialog')) {
    e.target.closest('dialog').close()
    // Resume scrolling now: the close event fires later and would cancel a menu link's scroll.
    lenis?.start()
  }
  const link = e.target.closest('a[href^="#"]')
  if (link) {
    e.preventDefault()
    goTo($(link.getAttribute('href')))
  }
})
$$('dialog').forEach((d) => d.addEventListener('close', () => lenis?.start()))
form.addEventListener('submit', (e) => {
  e.preventDefault()
  const d = Object.fromEntries(new FormData(form))
  const body = `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone}\n\n${d.message}`
  location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Luma Residence enquiry')}&body=${encodeURIComponent(body)}`
  $('.form-note').textContent = 'Your email app should open with the message ready to send.'
})

// --- Loader -----------------------------------------------------------------
const heroImg = $('.hero-photo .day')
const loaded = heroImg.complete ? Promise.resolve() : new Promise((r) => ['load', 'error'].forEach((n) => heroImg.addEventListener(n, r, { once: true })))
Promise.race([Promise.all([loaded, document.fonts.ready]), new Promise((r) => setTimeout(r, 4000))]).then(() => {
  gsap.to('.loader', { autoAlpha: 0, duration: 0.9, delay: 0.3, onComplete: () => $('.loader').remove() })
  if (!calm) gsap.from('.hero-copy h1 span, .hero-copy > .script, .hero-line', { y: 60, opacity: 0, duration: 1.3, stagger: 0.12, delay: 0.5, ease: 'power3.out' })
})

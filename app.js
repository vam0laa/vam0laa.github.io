const $ = (selector) => document.querySelector(selector)
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const adaptive = navigator.hardwareConcurrency <= 4 || navigator.connection?.saveData
const wide = matchMedia('(min-width:901px)')
const read = (key) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {}
}

const header = $('header'),
  menu = $('#menu'),
  sky = $('#sky')
function showMenu(open) {
  header.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
  if (open) $('nav a').focus({ preventScroll: true })
}
if (menu) {
  menu.onclick = () => showMenu(!header.classList.contains('open'))
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target)) showMenu(false)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('open')) {
      showMenu(false)
      menu.focus()
    }
  })
  header.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) showMenu(false)
  })
  wide.onchange = () => showMenu(false)
  if (location.protocol !== 'file:') $('.language').href = root.lang === 'tr' ? '/' : '/tr/'
}
const dialog = $('dialog:has(img)')
if (dialog) {
  $('#enlarge').onclick = () => {
    $('dialog img').src = $('#enlarge img').currentSrc
    dialog.showModal()
  }
  dialog.onclick = (e) => {
    if (e.target !== $('dialog img')) dialog.close()
  }
}

;(() => {
  const button = $('#pixel-loop')
  if (!button) return
  const video = button.querySelector('video')
  const enabled = () => !reduced.matches && !root.classList.contains('still')
  let wantsPlay = enabled() && !navigator.connection?.saveData,
    visible = false
  const sync = () => {
    if (visible && wantsPlay && !document.hidden) video.play().catch(() => {})
    else video.pause()
  }
  const state = () => {
    button.setAttribute('aria-pressed', String(!video.paused))
    button.querySelector('span').textContent = video.paused ? '▶' : 'Ⅱ'
  }
  video.addEventListener('play', state)
  video.addEventListener('pause', state)
  button.onclick = () => {
    wantsPlay = video.paused
    sync()
  }
  const motion = () => {
    wantsPlay = enabled()
    sync()
  }
  reduced.addEventListener('change', motion)
  new MutationObserver(() => {
    if (!enabled()) motion()
  }).observe(root, { attributes: true, attributeFilter: ['class'] })
  document.addEventListener('visibilitychange', sync)
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      sync()
    },
    { threshold: 0.12 },
  ).observe(button)
})()

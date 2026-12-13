let light = adaptive || read('eco') === 'yes'
;(() => {
  const home = $('#home'),
    atlas = $('#atlas'),
    panel = $('#settings'),
    search = $('#atlas input')
  const tr = root.lang === 'tr',
    all = (s) => [...document.querySelectorAll(s)]
  const names = all('.skies button')
  const motion = () => reduced.matches || root.classList.contains('still')
  const base = tr ? '/tr/' : '/'
  let active = $('.scene picture'),
    pending
  function paint(next) {
    if (!active || active.classList.contains(next)) {
      pending?.remove()
      pending = null
      return
    }
    if (pending?.classList.contains(next)) return
    pending?.remove()
    const layer = $('#' + next + '-art').content.firstElementChild.cloneNode(true)
    pending = layer
    layer.classList.add('incoming')
    const img = layer.querySelector('img')
    img.onload = () => {
      if (pending !== layer) return
      const old = active
      active = layer
      pending = null
      void layer.offsetWidth
      layer.classList.add('ready')
      setTimeout(() => old.remove(), motion() ? 0 : 1150)
    }
    img.onerror = () => {
      if (pending !== layer) return
      layer.remove()
      pending = null
      select(active.classList[0])
    }
    active.after(layer)
  }
  function tick() {
    const time = clock.format(),
      next = choice === 'auto' ? currentSky(time) : choice
    all('.mobile-time time,.time time,.zone time,.bar time').forEach((el) => (el.textContent = time))
    if (root.dataset.theme !== next) {
      root.dataset.theme = next
      dispatchEvent(new Event('weather'))
    }
    paint(next)
    names.forEach((el) => el.setAttribute('aria-pressed', el.dataset.key === choice))
    if (sky) {
      sky.setAttribute('aria-pressed', next === 'night')
      $('.time span').textContent = names[skies.indexOf(next)].textContent
    }
  }
  function select(value) {
    choice = value
    save('sky', value)
    tick()
  }
  active?.classList.add('ready')
  if (sky) sky.onclick = () => select(root.dataset.theme === 'night' ? 'day' : 'night')
  names.forEach(
    (el) =>
      (el.onclick = () => {
        select(el.dataset.key)
        panel.close()
      }),
  )
  tick()
  setInterval(() => {
    if (!document.hidden) tick()
  }, 30000)
  document.addEventListener('visibilitychange', () => {
    root.classList.toggle('away', document.hidden)
    if (!document.hidden) tick()
  })
  addEventListener('pageshow', () => {
    const value = read('sky')
    if (skies.includes(value)) choice = value
    tick()
  })
  const eco = $('#eco'),
    less = $('#less'),
    depth = $('#depth')
  eco.checked = light
  eco.disabled = !!adaptive
  depth.checked = read('depth') !== 'no'
  function prefs() {
    root.classList.toggle('eco', !!light)
    less.checked = root.classList.contains('still') || reduced.matches
    less.disabled = reduced.matches
    depth.disabled = less.checked || !!light
  }
  prefs()
  reduced.addEventListener('change', prefs)
  eco.onchange = () => {
    light = eco.checked
    save('eco', light ? 'yes' : 'no')
    prefs()
    dispatchEvent(new Event('quality'))
  }
  depth.onchange = () => {
    save('depth', depth.checked ? 'yes' : 'no')
    dispatchEvent(new Event('quality'))
  }
  less.onchange = () => {
    if (home) $('#pause').click()
    else {
      root.classList.toggle('still', less.checked)
      save('pause', less.checked ? 'yes' : 'no')
    }
    prefs()
  }
  function open(dialog) {
    if (dialog.open) return
    document.querySelector('dialog[open]')?.close()
    prefs()
    $('#level').value = read('volume') ?? 46
    if (dialog === atlas) {
      search.value = ''
      search.oninput()
    }
    dialog.showModal()
  }
  all('[data-atlas]').forEach((el) => (el.onclick = () => open(atlas)))
  all('[data-settings]').forEach((el) => (el.onclick = () => open(panel)))
  all('.panel').forEach(
    (el) =>
      (el.onclick = (e) => {
        if (
          e.target === el &&
          (e.clientX < el.getBoundingClientRect().left || e.clientX > el.getBoundingClientRect().right)
        )
          el.close()
      }),
  )
  all('.entry').forEach((el, i) => {
    el.id = 'entry-' + i
    const a = document.createElement('a')
    a.textContent = el.querySelector('b').textContent
    a.href = '#' + el.id
    a.onclick = () => (el.open = true)
    $('.routes').append(a)
  })
  const level = $('#level')
  level.oninput = () => save('volume', level.value)
  all('[data-change]').forEach((el) => (el.onclick = () => select(el.dataset.change)))
  $('[data-mix]').onclick = () => {
    if ($('#sound')) {
      $('#sound').click()
      $('[data-mix]').setAttribute('aria-pressed', $('#sound').getAttribute('aria-pressed'))
    } else open(panel)
  }
  const items = all('.routes>*')
  items.forEach((el) => el.addEventListener('click', () => atlas.close()))
  search.oninput = () => {
    const term = search.value.trim().toLocaleLowerCase(root.lang)
    items.forEach((el) => (el.hidden = !el.textContent.toLocaleLowerCase(root.lang).includes(term)))
    $('#atlas p').hidden = items.some((el) => !el.hidden)
  }
  atlas.onkeydown = (e) => {
    const list = items.filter((el) => !el.hidden)
    if (e.key === 'Enter' && e.target === search) list[0]?.click()
    if (list.length && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault()
      const index = list.indexOf(document.activeElement)
      list[
        ((index < 0 && e.key === 'ArrowUp' ? 0 : index) +
          list.length +
          (e.key === 'ArrowUp' ? -1 : 1)) %
          list.length
      ].focus()
    }
  }
  function film(on) {
    panel.close()
    atlas.close()
    if (!home) {
      location.href = base + '#cinema'
      return
    }
    root.classList.toggle('film', on)
    for (const el of all('header,.identity,.edge,main>section:not(#home),footer,.skip')) el.inert = on
    $('#leave').hidden = !on
    scrollTo({ top: 0, behavior: 'instant' })
    if (on) $('#leave').focus({ preventScroll: true })
    else $('#sky').focus({ preventScroll: true })
  }
  all('[data-film]').forEach((el) => (el.onclick = () => film(true)))
  if (home) {
    $('#leave').onclick = () => film(false)
    if (location.hash === '#cinema') {
      film(true)
      history.replaceState(null, '', location.pathname)
    }
  }
  document.addEventListener('keydown', (e) => {
    if (root.classList.contains('film')) {
      if (e.key === 'Escape') film(false)
      return
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      if (atlas.open) atlas.close()
      else open(atlas)
    }
  })
})()

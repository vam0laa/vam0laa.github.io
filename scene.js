;(() => {
  const home = $('#home'),
    scene = $('.scene'),
    water = $('#water'),
    pause = $('#pause')
  const ctx = water.getContext('2d')
  const portrait = matchMedia('(max-aspect-ratio:1/1)')
  let running = false,
    visible = false,
    frame = 0,
    elapsed = 0,
    last = 0,
    prev = 0
  let width = 0,
    height = 0,
    ratio,
    limit,
    paused = read('pause') === 'yes'
  const ripples = []
  // Coordinates relative to the painted plate, including its cropped edges.
  const glints = Array.from({ length: 84 }, (_, i) => ({
    x: (i * 0.618034) % 1,
    y: ((i * 37) % 83) / 83,
    phase: i * 1.977,
    speed: 0.5 + (i % 7) * 0.1,
  }))

  function size([{ contentRect }]) {
    const tall = portrait.matches
    width = contentRect.width
    height = contentRect.height * (tall ? 0.117 : 0.172)
    limit = tall ? 0.455 : 0.666
    ratio = Math.min(devicePixelRatio, light ? 1 : 1.5)
    water.width = Math.ceil(width * limit * ratio)
    water.height = Math.ceil(height * ratio)
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0)
    ripples.length = 0
  }
  function render(t) {
    const w = width * limit
    ctx.clearRect(0, 0, w, height)
    ctx.fillStyle = root.dataset.theme === 'night' ? '#dedaff' : '#fff8e1'
    const n = light ? 22 : portrait.matches ? 38 : 84
    for (let i = 0; i < n; i++) {
      const p = glints[i]
      const y = p.y * p.y
      const x = w * (p.x + 0.007 * Math.sin(t * 0.51 + p.phase))
      const row = height * (0.04 + y * 0.92) + 1.2 * Math.cos(t * 1.4 + p.phase)
      if (!portrait.matches && x > width * (0.65 - y * 0.22)) continue
      const wave = Math.max(0, Math.sin(t * p.speed + p.phase))
      ctx.globalAlpha = wave ** 3 * 0.65
      const len = width * (0.001 + 0.009 * y) * wave
      ctx.beginPath()
      ctx.moveTo(x - len, row)
      ctx.lineTo(x, row - (0.4 + y * 0.9))
      ctx.lineTo(x + len * 1.3, row)
      ctx.lineTo(x - len * 0.25, row + 0.55)
      ctx.fill()
    }
    ctx.strokeStyle = '#effcff'
    for (let i = ripples.length - 1; i >= 0; i--) {
      const { x, y, time } = ripples[i],
        age = (t - time) / 1.8
      if (age > 1) {
        ripples.splice(i, 1)
        continue
      }
      ctx.globalAlpha = 0.68 * (1 - age) ** 2
      ctx.beginPath()
      ctx.ellipse(x, y, 3 + age * 74, 1 + age * 14, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
  function loop(now) {
    if (!running) return
    if (last) elapsed += Math.min(80, now - last)
    last = now
    if (now - prev >= (light ? 100 : portrait.matches ? 50 : 33)) {
      render(elapsed / 1000)
      prev = now
    }
    frame = requestAnimationFrame(loop)
  }
  function sync() {
    const still = paused || reduced.matches
    root.classList.toggle('still', paused)
    home.classList.toggle('rest', !visible || document.hidden)
    pause.title = paused ? pause.dataset.resume : pause.dataset.pause
    pause.setAttribute('aria-label', pause.title)
    running = ctx && !still && visible && !document.hidden
    cancelAnimationFrame(frame)
    last = 0
    if (running) frame = requestAnimationFrame(loop)
    if (still) {
      ctx?.clearRect(0, 0, width, height)
      scene.style.removeProperty('--drift')
    }
  }
  function ripple(e) {
    if (!running || e.target.closest('button,a,input') || e.timeStamp - (ripple.last ?? -500) < 200)
      return
    const b = water.getBoundingClientRect()
    if (e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return
    ripples.push({ x: e.clientX - b.left, y: e.clientY - b.top, time: elapsed / 1000 })
    ripple.last = e.timeStamp
  }
  home.addEventListener('pointermove', ripple)
  home.addEventListener('pointerdown', ripple)
  let knocks = 0
  $('.brand').onclick = () => {
    if (++knocks === 3) {
      knocks = 0
      const label = $('.jp')
      clearTimeout(label.restore)
      label.textContent = '私の部屋'
      label.restore = setTimeout(() => (label.textContent = '小さな世界'), 2800)
    }
    if (reduced.matches || paused) return
    $('h1 svg>g:last-child path').animate(
      [{ transform: 'rotate(0)' }, { transform: 'rotate(180deg)' }],
      { duration: 780, easing: 'ease-out' },
    )
    $('.flock').animate([{ translate: '0 0' }, { translate: '4vw -3vh' }, { translate: '0 0' }], {
      duration: 3200,
      easing: 'ease-in-out',
    })
  }
  pause.onclick = () => {
    paused = !paused
    save('pause', paused ? 'yes' : 'no')
    sync()
  }
  function scroll() {
    if (!light && !paused && !reduced.matches && read('depth') !== 'no')
      scene.style.setProperty('--drift', scrollY * 0.12 + 'px')
  }
  addEventListener('quality', () => {
    scene.style.removeProperty('--drift')
    size([{ contentRect: scene.getBoundingClientRect() }])
    scroll()
    sync()
  })
  sync()
  new ResizeObserver(size).observe(scene)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) {
      addEventListener('scroll', scroll, { passive: true })
      scroll()
    } else removeEventListener('scroll', scroll)
    sync()
  }).observe(home)
  document.addEventListener('visibilitychange', sync)
  reduced.onchange = sync
})()

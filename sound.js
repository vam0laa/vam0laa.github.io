;(() => {
  const button = $('#sound'), track = $('#music'), volume = $('#level')
  let ctx, sleep
  let pending = !!$('#home')
  volume.value = read('volume') ?? 46
  const adjust = () => { track.volume = Number(volume.value) / 100 }
  adjust()
  volume.addEventListener('input', adjust)

  function update() {
    for (const el of [button, $('[data-mix]')])
      el?.setAttribute('aria-pressed', String(!track.paused))
  }
  track.onplay = update
  track.onpause = update

  async function start() {
    try {
      await track.play()
      pending = false
    } catch (err) {
      if (err.name !== 'NotAllowedError') pending = false
      update()
    }
  }
  button.onclick = () => {
    pending = false
    if (track.paused) start()
    else track.pause()
  }
  // If autoplay was blocked, retry within a trusted interaction.
  function retry(event) {
    if (!pending || !track.paused || document.hidden) return
    if (event.target.closest?.('#sound,[data-mix],[data-action="audio"]')) return
    if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return
    start()
  }
  if (pending) {
    document.addEventListener('click', retry)
    document.addEventListener('keydown', retry)
    document.addEventListener('visibilitychange', retry)
    if (!document.hidden) start()
  }
  if ($('#shell'))
    $('#shell').onclick = () => {
      $('figure [role]').hidden = false
      if (!window.AudioContext) return
      clearTimeout(sleep)
      const audio = ctx ??= new AudioContext()
      audio.resume().catch(()=>{})
      for (const [i, hz] of [523, 659, 784, 988].entries()) {
        const osc = audio.createOscillator(),
          gain = audio.createGain()
        const time = audio.currentTime + 0.14 * i
        osc.frequency.value = hz
        gain.gain.setValueAtTime(0.0001, time)
        gain.gain.exponentialRampToValueAtTime(0.001 + 0.001 * volume.value, time + 0.025)
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.4)
        osc.connect(gain).connect(audio.destination)
        osc.start(time)
        osc.stop(time + 1.45)
      }
      sleep = setTimeout(() => ctx.suspend(), 2100)
    }
})()

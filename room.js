;(() => {
  const terminal = $('#terminal'),
    line = $('#line input'),
    log = $('#terminal pre')
  const tr = root.lang === 'tr',
    base = tr ? '/tr/' : '/'
  const routes = {
    about: '#about',
    projects: '#projects',
    journal: '#journal',
    now: 'now/',
    room: 'room/',
    garden: 'garden/',
    guestbook: 'guestbook/',
    mochi: 'mochi/',
    karia: 'karia/',
    codex: 'codex/',
  }
  const commands = [
    'help',
    ...Object.keys(routes),
    'theme',
    'clear',
    'credits',
    'whoami',
    'exit',
    'sea',
  ]
  const history = []
  let index = 0
  function print(text) {
    log.textContent = (log.textContent + text + '\n').slice(-3200)
    log.scrollTop = log.scrollHeight
  }
  print(commands.join('  '))
  for (const button of document.querySelectorAll('[data-action]')) {
    button.onclick = () => {
      if (button.dataset.action === 'console') terminal.showModal()
      if (button.dataset.action === 'audio') $('#sound').click()
      if (button.dataset.action === 'lamp') {
        const lit = document.body.classList.toggle('bright')
        document
          .querySelectorAll('[data-action=lamp]')
          .forEach((el) => el.setAttribute('aria-pressed', lit))
      }
    }
  }
  $('#line').onsubmit = (e) => {
    e.preventDefault()
    const cmd = line.value.trim().toLowerCase()
    line.value = ''
    if (!cmd) return
    history.push(cmd)
    if (history.length > 40) history.shift()
    index = history.length
    print('› ' + cmd)
    if (Object.hasOwn(routes, cmd)) {
      location.href = base + routes[cmd]
      return
    }
    switch (cmd) {
      case 'help':
        print(commands.join('  '))
        break
      case 'exit':
        terminal.close()
        break
      case 'clear':
        log.textContent = ''
        break
      case 'theme':
        terminal.close()
        $('.bar [data-settings]').click()
        break
      case 'whoami':
        print(tr ? 'Kıyıdan geçen bir yolcu.' : 'A traveller passing through.')
        break
      case 'credits':
        print(
          tr ? 'niri.run · Yapay zekâ ile üretilmiş çizimler' : 'niri.run · AI-generated illustrations',
        )
        break
      case 'sea':
        location.href = base + '#cinema'
        break
      case 'moon':
        print('☾　小さな世界')
        break
      default:
        print(tr ? 'Bilinmeyen komut. help yaz.' : 'Unknown command. Try help.')
    }
  }
  line.onkeydown = (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      index = Math.min(history.length, Math.max(0, index + (e.key === 'ArrowUp' ? -1 : 1)))
      line.value = history[index] || ''
    }
    if (e.key === 'Tab' && !e.shiftKey && line.value) {
      const match = commands.filter((cmd) => cmd.startsWith(line.value))
      if (match.length === 1 && line.value !== match[0]) {
        e.preventDefault()
        line.value = match[0]
      }
    }
  }
})()

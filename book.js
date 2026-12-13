;(() => {
  if (location.hostname !== "127.0.0.1") return
  const form = $('#book'),
    result = $('#result'),
    tr = root.lang === 'tr'
  async function list() {
    try {
      const response = await fetch('/api/book')
      if (!response.ok) return
      const entries = await response.json()
      for (const { nickname, message, stamp } of entries) {
        const text = document.createElement('blockquote'),
          name = document.createElement('strong')
        name.textContent = stamp + '　' + nickname
        text.textContent = message
        text.prepend(name)
        $('#messages').append(text)
      }
      form.hidden = false
      result.textContent = entries.length
        ? ''
        : tr
          ? 'İlk sayfa henüz boş.'
          : 'The first page is still blank.'
    } catch {}
  }
  form.onsubmit = async (e) => {
    e.preventDefault()
    const button = $('#book button')
    button.disabled = true
    try {
      const response = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      if (response.status === 429) {
        result.textContent = tr ? 'Biraz bekleyip tekrar dene.' : 'Please wait before signing again.'
        return
      }
      if (response.status !== 201) throw Error()
      form.reset()
      result.textContent = tr
        ? 'Teşekkürler. Mesajın onay bekliyor.'
        : 'Thanks. Your message is waiting for review.'
    } catch {
      result.textContent = tr
        ? 'Mesaj kaydedilemedi. Alanları kontrol et.'
        : 'Could not save this note. Check your entries.'
    } finally {
      button.disabled = false
    }
  }
  list()
})()

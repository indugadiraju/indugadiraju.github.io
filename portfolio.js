const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const players = new Map()
let hovered = null

function highlight(row) {
  if (row === hovered) return
  hovered?.classList.remove('is-hovered')
  hovered = row
  hovered?.classList.add('is-hovered')
  for (const update of players.values()) update()
}

for (const video of document.querySelectorAll('.demo video')) {
  const button = video.closest('.demo')
  const row = button.closest('article')
  const name = row.querySelector('h3').textContent.split(':')[0]
  let visible = false
  let pausedByUser = false
  let manual = false

  function updatePlayback() {
    if ((hovered && hovered !== row) || !visible || document.hidden ||
        pausedByUser || (reducedMotion.matches && !manual)) {
      video.pause()
      return
    }
    if (!video.paused) return
    video.muted = true
    video.play().catch(() => {
      // Visitors can tap to play if the browser blocks autoplay.
    })
  }

  players.set(row, updatePlayback)
  row.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') highlight(row)
  })
  row.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse' || hovered !== row) return
    const next = event.relatedTarget?.closest?.('article')
    highlight(players.has(next) ? next : null)
  })
  video.onplay = () => button.setAttribute('aria-label', 'Pause ' + name + ' video')
  video.onpause = () => button.setAttribute('aria-label', 'Play ' + name + ' video')
  button.onclick = () => {
    manual = video.paused
    pausedByUser = !manual
    updatePlayback()
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) manual = false
    updatePlayback()
  })
  observer.observe(video)
  document.addEventListener('visibilitychange', updatePlayback)
  reducedMotion.addEventListener('change', updatePlayback)
}

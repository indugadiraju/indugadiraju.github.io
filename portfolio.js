const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

for (const video of document.querySelectorAll('.demo video')) {
  const button = video.closest('.demo')
  const name = button.closest('article').querySelector('h3').textContent.split(':')[0]
  let visible = false
  let pausedByUser = false
  let manual = false

  function updatePlayback() {
    if (!visible || document.hidden || pausedByUser || (reducedMotion.matches && !manual)) {
      video.pause()
      return
    }
    video.muted = true
    video.play().catch(() => {
      // Visitors can tap to play if the browser blocks autoplay.
    })
  }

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

(() => {
  const screen = document.querySelector('.ss-leaves')
  if (!screen) return
  const strip = screen.querySelector('.ss-panels')
  const controls = [...strip.querySelectorAll('button')]
  const close = () => {
    strip.removeAttribute('data-unfolded')
    controls.forEach(item => {
      item.setAttribute('aria-pressed','false')
      item.closest('figure').removeAttribute('data-open')
    })
  }
  controls.forEach(item => {
    item.hidden = false
    item.addEventListener('click', () => {
      const previous = item.getAttribute('aria-pressed') === 'true'
      close()
      if (previous) return
      item.setAttribute('aria-pressed','true')
      strip.setAttribute('data-unfolded','')
      item.closest('figure').setAttribute('data-open','')
    })
    item.addEventListener('keydown', e => { if(e.key === 'Escape') close() })
  })
  screen.querySelector('.ss-hint').hidden = false
})()

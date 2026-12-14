(() => {
  const root = document.querySelector('.reme-threshold')
  if (!root || !CSS.supports('clip-path', 'inset(0 0 0 50%)')) return
  const slider = root.querySelector('input')
  const knob = root.querySelector('.rm-knob')
  const hint = root.querySelector('.rm-instruction')
  function unveil() {
    const portion = Number(slider.value)
    root.style.setProperty('--cut', portion + '%')
    slider.setAttribute('aria-valuetext', portion === 0 ? '只留十七个点' : portion === 100 ? '完整居家画意' : '居家画意展开' + portion + '%')
    knob.style.opacity = (portion <= 5 || portion >= 95) ? '0' : '1'
  }
  slider.hidden = knob.hidden = false
  hint.textContent = '左右拖动画面'
  slider.addEventListener('input', unveil)
  window.addEventListener('pageshow', unveil)
  unveil()
})()

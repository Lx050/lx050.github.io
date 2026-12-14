(() => {
  const body = document.body
  if (body.dataset.essay !== 'career-ideal') return
  const art = document.getElementById('ci-paint-plate')
  const stage = document.getElementById('visual-exhibit')
  const cover = document.querySelector('.cover > .wrap')
  const front = document.getElementById('ci-front-piece')
  const near = document.getElementById('ci-near-piece')
  const ethics = document.getElementById('ci-ethical-piece')
  const first = document.querySelector('#ch-1 .pass')
  const fourth = document.querySelector('#ch-4 .chapter-prose')
  if (![art,stage,cover,front,near,ethics,first,fourth].every(Boolean)) return
  const room = document.createElement('details')
  room.className = 'ci-lab'
  const title = document.createElement('summary')
  title.textContent = '打开留存、边界、推演三层'
  const exhibit = stage.querySelector('.ci-conservation')
  if (!exhibit) return
  // Keep the reusable SVG rendered even when its workbench is collapsed.
  // A visual definition inside display:none is not consistently usable in WebKit.
  const sourceSVG = art.ownerSVGElement
  const defsHost = document.createElementNS('http://www.w3.org/2000/svg','svg')
  defsHost.classList.add('ci-library')
  defsHost.setAttribute('width','0')
  defsHost.setAttribute('height','0')
  defsHost.setAttribute('aria-hidden','true')
  defsHost.setAttribute('focusable','false')
  const shared = document.createElementNS('http://www.w3.org/2000/svg','defs')
  const defs = sourceSVG.querySelector('defs')
  if (!defs) return
  while (defs.firstChild) shared.appendChild(defs.firstChild)
  defs.remove()
  shared.appendChild(art)
  defsHost.appendChild(shared)
  body.appendChild(defsHost)
  const original = document.createElementNS('http://www.w3.org/2000/svg', 'use')
  original.setAttribute('href','#ci-paint-plate')
  sourceSVG.prepend(original)

  cover.append(front.content.cloneNode(true))
  first.append(near.content.cloneNode(true))
  fourth.prepend(ethics.content.cloneNode(true))
  room.appendChild(title)
  room.appendChild(exhibit)
  stage.appendChild(room)
  body.classList.add('ci-continuity')
  const open = () => {
    if (location.hash === '#visual-exhibit') room.open = true
  }
  document.querySelector('.visual-link')?.addEventListener('click', () => { room.open = true })
  addEventListener('hashchange',open)
  open()

  if ('IntersectionObserver' in window) {
    const cue = new IntersectionObserver(entries => {
      entries.forEach(({target, isIntersecting}) => {
        if (isIntersecting) {
          target.classList.add('ci-seen')
          cue.unobserve(target)
        }
      })
    }, {threshold: .32})
    document.querySelectorAll('.ci-frontplate,.ci-cut-near').forEach(figure => cue.observe(figure))
  }
})()

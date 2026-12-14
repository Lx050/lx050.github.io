(() => {
  const body = document.body
  if (body.dataset.essay !== 'chengqiang-xia-de-renmen') return
  const stage = document.getElementById('visual-exhibit')
  const cover = document.querySelector('.cover > .wrap')
  const opening = document.getElementById('cq-front-piece')
  const collection = stage?.querySelector('.cq-album')
  if (![stage,cover,opening,collection].every(Boolean)) return
  cover.append(opening.content.cloneNode(true))
  const album = document.createElement('details')
  album.className = 'cq-contact'
  const title = document.createElement('summary')
  title.textContent = '展开十五张现场底片'
  album.append(title, collection)
  stage.appendChild(album)
  body.classList.add('cq-continuity')

  // Focus markers appear beside real full photographs; nothing painted in or
  // digitally reconstructed, no motion on the people in the original frames.
  const focus = {
    '01': [36,54,'门洞与车流'],
    '04': [46,64,'砖缝中的草'],
    '05': [49,63,'墙根下的蓝围布'],
    '09': [43,75,'打开的红白扇面'],
    '12': [56,49,'树间张开的双臂'],
    '15': [29,42,'墙根的青砖'],
  }
  const shots = document.querySelectorAll('main .panel-photo .ph img[src*="863632-"]')
  shots.forEach(photo => {
    const m = photo.getAttribute('src').match(/863632-(\d\d)/)
    const point = m && focus[m[1]]
    if (!point) return
    const panel = photo.closest('figure')
    const frame = photo.parentElement
    if (frame.children.length !== 1) return
    frame.classList.add('cq-searcher')
    frame.style.setProperty('--cq-x',point[0]+'%')
    frame.style.setProperty('--cq-y',point[1]+'%')
    const marking = document.createElement('span')
    marking.className = 'cq-reticle'
    marking.setAttribute('aria-hidden','true')
    marking.appendChild(document.createElement('i'))
    const tick = document.createElement('span')
    tick.className = 'cq-moment'
    tick.setAttribute('aria-hidden','true')
    tick.textContent = m[1]+' / 15'
    frame.append(marking, tick)
    panel.classList.add('cq-pass')
  })
  const see = document.querySelector('.visual-link')
  const open = () => {
    if (location.hash === '#visual-exhibit') album.open = true
  }
  see?.addEventListener('click', () => { album.open = true })
  addEventListener('hashchange',open)
  open()
  if (!('IntersectionObserver' in window)) return
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target,isIntersecting}) => {
      if (isIntersecting) {
        target.classList.add('cq-focused')
        observer.unobserve(target)
      }
    })
  }, {threshold:.42})
  document.querySelectorAll('.cq-searcher').forEach(where => observer.observe(where))
})()

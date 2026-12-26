const form = document.querySelector<HTMLFormElement>('#proposals')!
const options = Array.from(form.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'))
const approve = form.querySelector<HTMLButtonElement>('button[type="submit"]')!
const receipt = document.querySelector<HTMLElement>('#receipt')!
const heading = receipt.querySelector('h4')!
const list = receipt.querySelector('ul')!

function updateCount() {
  const count = options.filter(item => item.checked).length
  approve.textContent = count ? `批准 ${count} 项` : '请先勾选'
  approve.disabled = count === 0
}

function conclude(deferAll: boolean) {
  let created = 0
  list.replaceChildren(...options.map(option => {
    const selected = !deferAll && option.checked
    if (selected) created++
    const row = document.createElement('li')
    const title = option.nextElementSibling!.firstChild!.textContent
    const status = document.createElement('strong')
    status.textContent = selected ? '已创建待办' : '保留为提案'
    row.classList.toggle('created', selected)
    row.append(status, document.createTextNode(title ?? ''))
    return row
  }))
  heading.textContent = created ? `模拟记录 · 新增 ${created} 条待办` : '模拟记录 · 没有写入待办'
  form.hidden = true
  receipt.hidden = false
  heading.focus({ preventScroll: true })
}

form.addEventListener('change', updateCount)
form.addEventListener('submit', event => {
  event.preventDefault()
  if (options.some(item => item.checked)) conclude(false)
})
document.querySelector('#defer')!.addEventListener('click', () => conclude(true))
document.querySelector('#again')!.addEventListener('click', () => {
  receipt.hidden = true
  form.hidden = false
  form.reset()
  updateCount()
  options[0].focus({ preventScroll: true })
})
updateCount()
form.hidden = false

const choices = Array.from(document.querySelectorAll<HTMLAnchorElement>('.choices a'))
const enlarge = document.querySelector<HTMLAnchorElement>('#enlarge')!
const screen = enlarge.querySelector('img')!
const caption = document.querySelector('figcaption')!
const viewer = document.querySelector<HTMLDialogElement>('#viewer')!
const original = viewer.querySelector('img')!

function select(link: HTMLAnchorElement) {
  choices.forEach(item => item.removeAttribute('aria-current'))
  link.setAttribute('aria-current', 'true')
  enlarge.href = screen.src = link.href
  screen.alt = link.textContent ?? ''
  caption.textContent = link.dataset.caption ?? ''
}

function followNormally(event: MouseEvent) {
  return event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey
}

choices.forEach((link, index) => {
  link.addEventListener('click', event => {
    if (followNormally(event)) return
    event.preventDefault()
    select(link)
  })
  link.addEventListener('keydown', event => {
    const step = ['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 :
      ['ArrowUp', 'ArrowLeft'].includes(event.key) ? -1 : 0
    if (!step) return
    event.preventDefault()
    const target = choices[(index + step + choices.length) % choices.length]
    select(target)
    target.focus()
  })
})

enlarge.addEventListener('click', event => {
  if (followNormally(event) || !viewer.showModal) return
  event.preventDefault()
  original.src = screen.src
  original.alt = screen.alt
  viewer.querySelector('strong')!.textContent = screen.alt
  viewer.showModal()
  viewer.querySelector('.viewport')!.scrollTo(0, 0)
})
viewer.querySelector('button')!.addEventListener('click', () => viewer.close())
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close() })
viewer.addEventListener('close', () => {
  // A queued close event can arrive after the user has already focused another screenshot.
  const active = document.activeElement
  if (!viewer.open && (!active || active === document.body || viewer.contains(active))) {
    enlarge.focus({ preventScroll: true })
  }
})

const copyLink = document.querySelector<HTMLButtonElement>('.copy-case')!
const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!
copyLink.hidden = false
copyLink.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(canonical.href)
    copyLink.textContent = '案例链接已复制'
  } catch {
    const fallback = document.createElement('input')
    fallback.readOnly = true
    fallback.className = 'case-link'
    fallback.setAttribute('aria-label', '请手动复制案例链接')
    fallback.value = canonical.href
    copyLink.replaceWith(fallback)
    fallback.select()
  }
})

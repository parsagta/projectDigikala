import { direct, bundles } from './image-index.js'

// Fetch each local image bundle once, even for simultaneous gallery and carousel requests.
const cache = new Map()
async function readBundle(file) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(new URL(file, import.meta.url), { credentials: 'omit' })
      if (!response.ok) throw new Error(`${file} returned ${response.status}`)
      return await response.json()
    } catch (error) {
      if (attempt === 2) { cache.delete(file); throw error }
      await new Promise(done => setTimeout(done, 450 * (attempt + 1)))
    }
  }
}
export async function resolveImage(path) {
  const key = String(path).replace(/^\.?\//, '')
  if (Object.hasOwn(direct, key)) return './' + direct[key]
  if (!Object.hasOwn(bundles, key)) throw new Error('Unknown image path: ' + key)
  const file = bundles[key]
  if (!cache.has(file)) cache.set(file, readBundle(file))
  const value = (await cache.get(file))[key]
  if (typeof value !== 'string' || !/^data:image\/(png|jpeg|webp|svg\+xml);base64,/.test(value)) {
    throw new Error(`Invalid image ${key} in ${file}`)
  }
  return value
}

const selectors = 'img[data-art], [data-art-bg]'
const mobile = matchMedia('(max-width:700px)')
const requested = new WeakMap()
async function paint(node) {
  const source = node.closest('picture')?.querySelector('source[data-art-set]')
  const useMobile = Boolean(source && mobile.matches)
  const path = useMobile ? source.dataset.artSet : node.dataset.art || node.dataset.artBg
  if (path === requested.get(node)) return
  requested.set(node, path)
  try {
    const url = await resolveImage(path)
    if (!node.isConnected || requested.get(node) !== path) return
    if (node.hasAttribute('data-art-bg')) {
      node.style.backgroundImage = `url("${url}")`
    } else {
      if (source && useMobile) source.srcset = url
      else source?.removeAttribute('srcset')
      node.src = url
    }
    node.removeAttribute('data-art-failed')
  } catch (error) {
    requested.delete(node)
    node.setAttribute('data-art-failed', '')
    console.error(error)
  }
}
const near = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (isIntersecting) { near.unobserve(target); paint(target) }
  }
}, {rootMargin:'420px 280px'}) : null
function register(node) {
  if (near && node.loading === 'lazy' && !node.closest('dialog')) near.observe(node)
  else paint(node)
}
function scan(root, update) {
  if (root.nodeType !== 1) return
  if (root.matches(selectors)) update(root)
  root.querySelectorAll(selectors).forEach(update)
}
// Rendering uses innerHTML in multiple modules. Observe both initial markup and updates,
// including search suggestions, product zoom, local receipts and newly opened stories.
new MutationObserver(records => {
  for (const record of records) {
    if (record.type === 'attributes') {
      const target = record.target.matches('source') ? record.target.parentElement?.querySelector('img[data-art]') : record.target
      if (target) paint(target)
      continue
    }
    if (near) for (const node of record.removedNodes) scan(node, img => near.unobserve(img))
    for (const node of record.addedNodes) scan(node, register)
  }
}).observe(document.documentElement, {childList:true, subtree:true, attributeFilter:['data-art','data-art-set','data-art-bg']})
scan(document.documentElement, register)
mobile.addEventListener('change', () => document.querySelectorAll('picture img[data-art]').forEach(paint))
window.addEventListener('online', () => document.querySelectorAll('[data-art-failed]').forEach(paint))

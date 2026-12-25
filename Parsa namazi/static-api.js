// The build takes the pure catalog and validation rules from server.mjs. No Node code runs on the host.
import { ApiError, field, invalid, makeOrder, missing, productsPage, searchable } from './store-rules.js'

const storagePrefix = `dk:${new URL('.', import.meta.url).pathname}:`
async function load(name) {
  const response = await fetch(new URL(`./${name}.json`, import.meta.url), { credentials: 'omit' })
  if (!response.ok) throw new ApiError(response.status, 'بارگیری داده‌های فروشگاه ممکن نشد.')
  return response.json()
}
async function catalog() {
  const [home, products] = await Promise.all([load('home'), load('products')])
  const byId = new Map(products.map(p => [Number(p.id), p]))
  const categories = new Map(home.categories.map(c => [c.slug ?? c.id, c.title ?? c.name]))
  const index = new Map(products.map(p => [p.id, searchable([p.title, p.brand, p.category,
    categories.get(p.category), p.tags, p.keywords, p.model].join(' '))]))
  return { home, products, byId, index }
}
function save(key, value) {
  try { localStorage.setItem(storagePrefix + key, JSON.stringify(value)) }
  catch { throw new ApiError(507, 'ذخیره در مرورگر ممکن نیست. فضای ذخیره‌سازی را بررسی کنید.') }
}
function readBody(raw) {
  try {
    const data = JSON.parse(raw)
    if (data && typeof data === 'object' && !Array.isArray(data)) return data
  } catch { /* Match the local server's validation message. */ }
  invalid('ساختار درخواست معتبر نیست.')
}
let pending
export async function api(url, options = {}) {
  const { pathname, searchParams } = new URL(url, 'https://store.invalid/')
  const method = (options.method || 'GET').toUpperCase()
  if (method === 'POST' && pathname === '/api/newsletter') {
    const email = field(readBody(options.body).email, 'ایمیل', 254)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) invalid('ایمیل معتبر نیست.')
    save('newsletter', true)
    return { ok: true }
  }
  if (method === 'GET' && /^\/api\/orders\/[a-f0-9-]{36}$/.test(pathname)) {
    let receipt
    try { receipt = JSON.parse(localStorage.getItem(storagePrefix + pathname)) }
    catch { missing() }
    return receipt ?? missing()
  }
  pending ??= catalog().catch(error => { pending = undefined; throw error })
  const { home, products, byId, index } = await pending
  if (method === 'GET') {
    if (pathname === '/api/home') return home
    if (pathname === '/api/products') return productsPage(products, byId, index, searchParams)
    if (/^\/api\/products\/\d+$/.test(pathname)) return byId.get(Number(pathname.split('/').pop())) ?? missing()
  }
  if (method === 'POST' && pathname === '/api/orders') {
    const { receipt } = makeOrder(readBody(options.body), byId)
    // Persist only the receipt. Recipient name, mobile, street address and email never leave the page.
    save('/api/orders/' + receipt.id, receipt)
    return receipt
  }
  missing()
}

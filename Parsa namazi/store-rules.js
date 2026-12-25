const randomUUID = () => {
  if (globalThis.crypto.randomUUID) return globalThis.crypto.randomUUID()
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-')
}
const digits = value => String(value ?? '').replace(/[۰-۹٠-٩]/g, c => c.charCodeAt(0) & 15)
const normalize = value => digits(value).normalize('NFKC').toLowerCase()
  .replace(/[يىئ]/g, 'ی').replace(/ك/g, 'ک').replace(/[أآإ]/g, 'ا').replace(/ؤ/g, 'و')
  .replace(/[\u0640\u064b-\u065f\u0670\u200c\u200d]/g, '').trim()
const searchable = value => normalize(value).replace(/[^\p{L}\p{N}]/gu, '')
const parse = text => JSON.parse(text.replace(/^\uFEFF/, ''))
const discount = p => p.oldPrice > p.price ? 1 - p.price / p.oldPrice : 0
const sorts = {
  popular: (a, b) => (b.sales ?? b.popularity ?? 0) - (a.sales ?? a.popularity ?? 0),
  cheap: (a, b) => a.price - b.price,
  expensive: (a, b) => b.price - a.price,
  discount: (a, b) => discount(b) - discount(a),
  new: (a, b) => b.id - a.id
}
class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status }
}
const invalid = (message = 'اطلاعات واردشده معتبر نیست.') => { throw new ApiError(400, message) }
const missing = () => { throw new ApiError(404, 'موردی پیدا نشد.') }
function integer(value, fallback, min = 0, max = Number.MAX_SAFE_INTEGER) {
  if (value == null || value === '') return fallback
  const n = Number(digits(value))
  if (!Number.isSafeInteger(n) || n < min || n > max) invalid('مقدار عددی خارج از محدوده است.')
  return n
}
function productsPage(products, byId, index, params) {
  const page = integer(params.get('page'), 1, 1)
  const limit = integer(params.get('limit'), 24, 1, 500)
  const min = integer(params.get('min'), 0)
  const max = integer(params.get('max'), Infinity)
  const category = normalize(params.get('category'))
  const brands = params.getAll('brand').flatMap(b => b.split(',')).map(normalize).filter(Boolean)
  const terms = normalize(params.get('q')).split(/\s+/).map(searchable).filter(Boolean)
  const sort = params.get('sort')
  let pool = products
  if (params.has('ids')) {
    const ids = new Set(digits(params.get('ids')).split(',').filter(Boolean).map(Number))
    pool = [...ids].map(id => byId.get(id)).filter(Boolean)
  }
  const matches = pool.filter(p =>
    (!category || category === 'all' || normalize(p.category) === category) &&
    (!brands.length || brands.includes(normalize(p.brand))) &&
    (params.get('offer') !== '1' || discount(p) > 0) &&
    (params.get('available') !== '1' || p.stock > 0) &&
    p.price >= min && p.price <= max && terms.every(term => index.get(p.id).includes(term)))
  if (sort && Object.hasOwn(sorts, sort)) matches.sort(sorts[sort])
  return { items: matches.slice((page - 1) * limit, page * limit), total: matches.length, page, limit }
}
function field(value, label, max, min = 1) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    invalid(`${label} را درست وارد کنید.`)
  }
  return value.trim()
}
function makeOrder(data, byId) {
  const name = field(data.name, 'نام و نام خانوادگی', 100, 2)
  const city = field(data.city, 'شهر', 100)
  const address = field(data.address, 'نشانی', 600, 5)
  const phone = digits(data.phone).replace(/[\s-]/g, '').replace(/^(\+98|0098)/, '0')
  if (!/^09\d{9}$/.test(phone)) invalid('شماره موبایل معتبر نیست.')
  if (!['standard', 'express'].includes(data.shipping)) invalid('روش ارسال را انتخاب کنید.')
  if (!Array.isArray(data.items) || !data.items.length || data.items.length > 100) invalid('سبد خرید معتبر نیست.')
  const counts = new Map()
  let subtotal = 0
  const items = data.items.map(line => {
    const product = byId.get(Number(line?.id))
    if (!product) invalid('کالای انتخابی پیدا نشد.')
    const { id, title, image, price, stock } = product
    const { quantity } = line
    const color = line.color == null || line.color === '' ? '' : field(line.color, 'رنگ', 60)
    if (color && Array.isArray(product.colors) && !product.colors.includes(color)) invalid('رنگ انتخابی برای این کالا موجود نیست.')
    if (!Number.isSafeInteger(quantity) || quantity < 1) invalid('تعداد کالا معتبر نیست.')
    counts.set(id, (counts.get(id) ?? 0) + quantity)
    if (counts.get(id) > stock) throw new ApiError(409, `موجودی ${title} کافی نیست.`)
    subtotal += quantity * price
    return { id, title, image, price, quantity, color }
  })
  const shipping = data.shipping === 'express' ? 99000 : subtotal >= 1000000 ? 0 : 49000
  const receipt = { id: randomUUID(), createdAt: new Date().toISOString(), items, subtotal, shipping,
    total: subtotal + shipping, method: data.shipping }
  return { receipt, customer: { name, city, address, phone } }
}

export { ApiError, field, invalid, makeOrder, missing, productsPage, searchable }
